"use strict";
// Ortak kisa yollar, oyunun durumu ve sesler.
const $=s=>document.querySelector(s), PXM=376, AYAK=1240, DURX=-.75, GIRX=-2.5, YSINIR=2.9;      // metre
const yay=x=>x<=0?0:x>=1?1:1-Math.cos(x*Math.PI*2.35)*Math.exp(-5.4*x);     // yaylanma, sonu 1
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const c=$("#tuval"), x=c.getContext("2d"); let H=1920,TG=1080,OL=1,VW=1080,VH=1920,Y0=0,KX=2.25,GENIS=false,MG=390,M=844,MK=1,DPR=1;
const AZ=!!window.matchMedia?.("(prefers-reduced-motion:reduce)").matches;          // hareketi azalt ayari
// faz: yol (yer secme) -> gir -> plan -> merak -> panel -> kes (gez, bul) <-> yakin.   ekranlar: sozluk, hatirla, kisi, mektup
const D={faz:"yol",t:0,T:0,s:0,dur:0,git:-1,kap:-1,bul:new Set(),eski:new Set(),ogr:{},gor:{},ana:0,acik:0,tur:1,toh:1,kisi:null,canta:true,bx:DURX,kx:0,yon:1,dokT:0,girT:-9}; window.D=D;
const SAHNEDE=new Set(["gir","plan","merak","panel","kes","yakin"]);

// Gercek kayitlar (varlik/gs_*.mp3; kaynaklari Hakkinda sayfasinda, uretimi kaynak/ses_gercek.py). Kisa olanlar ilk dokunusta, ortam o yere girince, muzik sirasi gelince iner.
const GS=a=>"varlik/gs_"+a+".mp3", KISA=["tik","dogru","dogru2","besli","bitti","yanlis","kagit","gecis","adim","tak","saat"], YERK={metro:["metro","trengel","trengit"],sokak:["otodur"],otobus:["otogit","otodur"],ev:["otodur"]}, DON={metro:40,otogit:17,otodur:6};
const MUZ={menu:{d:"menu",g:1.15,ara:[4,7]},yer:{d:"yer",g:.62,ara:[38,70]},mektup:{d:"son",g:.8,ara:[8,12]},gerilim:{d:"gerilim",g:1.25},son:{d:"son",g:1.1,ara:[8,12]}}, MGEC=1.8;          // d: varlik/gs_<d>.mp3, parca degisince yalniz bu ad degisir. MGEC: gecis suresi (sn)
const MDUZ=(()=>{try{const v=localStorage.getItem("kelimeAviMuzik");return v===null||!(+v>=0&&+v<=100)?1:+v/100}catch(e){return 1}})();          // Hakkinda sayfasindaki tek duzey ayari          // ara: parca bitince kac saniye sessizlik
const ADRS=u=>SUR(ADR(u));
const SES={acik:(()=>{try{return localStorage.getItem("kelimeAviSes")!=="0"}catch(e){return true}})(),b:{},x:null,muzik:null,h:null};
// ---------- ses yolu.  arayuz: kuru -> cikis.  dunya: oda yankisi + yon + uzaklik -> cikis.  ortam: yerin surekli sesi -> cikis
// t: yankinin sonme suresi (sn) · tiz: tizler kac kat cabuk soner · p: yanki payi · il: ilk yansimalar (ms)
const ODA={metro:{t:1.9,tiz:.42,p:.50,il:[13,27,41,66,93]},okul:{t:1.2,tiz:.5,p:.64,il:[9,17,28,43]},sokak:{t:.35,tiz:.6,p:.68,il:[14,31,52]},otobus:{t:.35,tiz:.6,p:.68,il:[14,31,52]},ev:{t:.33,tiz:.32,p:1.1,il:[6,12,20]}};
function odaSesi(ad){ const A=SES.x,o=ODA[ad],R=A.sampleRate,n=Math.ceil(R*o.t),b=A.createBuffer(2,n,R);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){const z=i/n,k=.75*Math.exp(-z*3/o.tiz/2.2)+.04;y+=k*(Math.random()*2-1-y);d[i]=y*Math.exp(-6.9*z)*Math.min(1,i/(R*.012))/Math.sqrt(k)*.5}
    o.il.forEach((m,j)=>{const q=Math.round(R*(m+c*1.7+Math.random())/1000);if(q<n)d[q]+=(j%2?-1:1)*1.6/(1+j*.55)})} return b }
function yol(){ if(SES.h)return SES.h; const A=SES.x,g=(k,h)=>{const n=A.createGain();n.gain.value=k;n.connect(h);return n},S=A.createDynamicsCompressor();
  S.threshold.value=-4;S.knee.value=3;S.ratio.value=20;S.attack.value=.003;S.release.value=.15; const son=g(.8,A.destination); S.connect(son);      // yalniz tepe sinirlayici; .8: sinirlayicinin kendi yukseltmesini geri alir
  const yanki=A.createConvolver(),yv=g(0,S); yanki.connect(yv); return SES.h={S,yanki,yv,gon:g(1,yanki),kuru:g(1,S),ortam:g(1,S),muzik:g(MDUZ,S),ger:g(1,S),oda:null} }
function odaKur(ad){ const h=yol(); if(h.oda===ad||!ODA[ad])return; h.oda=ad; h.yanki.buffer=odaSesi(ad); h.yv.gain.value=ODA[ad].p }
let YERX=null; const yerden=(X,f)=>{const o=YERX;YERX=X;try{return f()}finally{YERX=o}};          // icinde calan her ses X metrede duyulur
function dunya(g=1,X=YERX){ const A=SES.x,h=yol(),v=A.createGain(),w=A.createGain(),u=X==null?0:X-(D.kx||0),y=1/(1+Math.max(0,Math.abs(u)-.8)*.45); v.gain.value=g*y; w.gain.value=g*Math.sqrt(y);          // uzaklasinca dogrudan ses cok, yanki az kisilir
  const p=A.createStereoPanner?.(); if(p){p.pan.value=Math.min(.8,Math.max(-.8,u/2.6));v.connect(p).connect(h.kuru)}else v.connect(h.kuru); w.connect(h.gon); const gir=A.createGain(),ob=Math.abs(u)-1.5; let c=gir; if(ob>0){c=A.createBiquadFilter();c.type="lowpass";c.Q.value=.5;c.frequency.value=16000/(1+ob*.55);gir.gain.value=1+Math.min(ob,6)*.08;gir.connect(c)} c.connect(v); c.connect(w); return gir }
function cal(b,g=1,hiz=1,h){ if(!SES.acik||!SES.x||!b)return; const k=SES.x.createBufferSource(),v=SES.x.createGain(); k.buffer=b;k.playbackRate.value=hiz;v.gain.value=g;k.connect(v).connect(h||yol().kuru);k.start();return k }
function ses(ad,g=1){ if(ad==="adim")return adimCal(g); return cal(SES.b[ad],g) }
const kayit=(ad,g=1,hiz=1,bas=0,sur=0)=>{ if(!SES.acik||!SES.x||!SES.b[ad])return; const k=SES.x.createBufferSource(),v=SES.x.createGain();k.buffer=SES.b[ad];k.playbackRate.value=hiz;v.gain.value=g;k.connect(v).connect(dunya());k.start(SES.x.currentTime+bas);if(sur){const t=SES.x.currentTime+bas;v.gain.setValueAtTime(g,t+sur*.4);v.gain.linearRampToValueAtTime(0,t+sur);k.stop(t+sur+.02)}return k };          // odanin icinde, YERX yerinde
const sesAc=async u=>SES.x.decodeAudioData(await(await fetch(ADRS(u))).arrayBuffer());
async function sesBaslat(){ if(!SES.acik||document.querySelector("#sunar:not(.ac)"))return; const A=window.AudioContext||window.webkitAudioContext; if(!A)return; SES.x??=new A(); if(SES.x.state!=="running")SES.x.resume().catch(()=>{}); if(SES.yuk)return; SES.yuk=1;
  await Promise.all(KISA.filter(a=>!SES.b[a]).map(async a=>{try{SES.b[a]=await sesAc(GS(a))}catch(e){}})); SES.yuk=0; setTimeout(muzik,D.hazT&&performance.now()-D.hazT>4000?0:1500); ortam(); setTimeout(beyaz,200) }
async function kayitAl(ad){ const L=(YERK[ad]||[]).filter(a=>!(a in SES.b)); if(!L.length)return; let n=0;
  await Promise.all(L.map(async a=>{SES.b[a]=null;try{SES.b[a]=await sesAc(GS(a));n++}catch(e){delete SES.b[a]}}));
  for(const k in YERK)if(k!==ad)for(const a of YERK[k])if(SES.b[a]&&!YERK[ad].includes(a))delete SES.b[a]; if(n&&ORT?.ad===ad){ORT.ad="";ortam()} }          // bellekte tek yerin ortam kaydi durur
// ---- muzik: menude, yerlerde (arada uzun sessizlik), korkuda ve sonda ayri parca. Bellekte yalniz calan parca ile gerilim durur.
const MZ={ad:null,k:null,v:null,b:{},n:0,zor:null};
async function muzAl(ad){ const d=MUZ[ad].d; if(MZ.b[d])return MZ.b[d]; const O=window.OfflineAudioContext||window.webkitOfflineAudioContext; let q; const ham=await(await fetch(ADRS(GS(d)))).arrayBuffer(); try{q=await new O(2,1,32000).decodeAudioData(ham.slice(0))}catch(e){q=await SES.x.decodeAudioData(ham)} return MZ.b[d]=q }          // 32 kHz: bellek ucte bir az
function muzKes(sn=1.1){ clearTimeout(MZ.z); if(MZ.k){const k=MZ.k,v=MZ.v,t=SES.x.currentTime;k.onended=null;v.gain.cancelScheduledValues(t);v.gain.setValueAtTime(v.gain.value,t);v.gain.linearRampToValueAtTime(0,t+sn);k.stop(t+sn+.05);MZ.k=MZ.v=null} }
async function muzCal(ad,bekle=0,git=MGEC){ const n=++MZ.n; muzKes(ad==="gerilim"?.5:MGEC); MZ.ad=ad; for(const a in MZ.b)if(a!==MUZ[ad]?.d&&a!=="gerilim")delete MZ.b[a]; if(!ad){delete MZ.b.gerilim;return} let b; try{b=await muzAl(ad)}catch(e){MZ.ad=null;return}
  const bas=()=>{ if(MZ.n!==n||!SES.acik)return; const A=SES.x,t=A.currentTime,k=A.createBufferSource(),v=A.createGain(),h=yol(); k.buffer=b; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(MUZ[ad].g,t+git); k.connect(v).connect(ad==="gerilim"?h.ger:h.muzik); k.start(t); MZ.k=k; MZ.v=v; k.onended=()=>{ if(MZ.n!==n)return; MZ.k=MZ.v=null; const r=MUZ[ad].ara; if(r)MZ.z=setTimeout(bas,1000*(r[0]+(r[1]-r[0])*Math.random())) } };
  if(MZ.n===n)MZ.z=setTimeout(bas,bekle*1000) }
function muzik(){ if(!SES.x)return; const yer=SAHNEDE.has(D.faz),ist=!SES.acik?null:MZ.zor||(yer?"yer":D.faz==="mektup"&&typeof YENIOLUR==="function"&&YENIOLUR()?"son":D.faz==="mektup"?"mektup":"menu"); if(ist===MZ.ad)return; muzCal(ist,ist==="yer"?(MZ.ad==="gerilim"?22:3):0,ist==="gerilim"?3.6:MGEC); }
const gerilim=v=>{ MZ.zor=v?"gerilim":null; if(!v)muzKes(.12); muzik() };          // korku: ac -> yavasca yukselir; kapat -> bir anda susar, 22 sn sonra yerin muzigi doner
const kis2=k=>{if(!SES.h||!SES.x)return;for(const[n,d]of[[SES.h.ortam,1],[SES.h.muzik,MDUZ]])n.gain.setTargetAtTime(k*d,SES.x.currentTime,.15)};          // kelime okunurken ortam kisilir: soyle() cagirir

// ---------- o anda uretilen kisa sesler (dosya yok); hepsi odanin icinde, YERX yerinde duyulur
const ton=(f,bas,sure,g=.15,tip="sine",f2)=>{ if(!SES.acik||!SES.x)return; const t=SES.x.currentTime+bas,o=SES.x.createOscillator(),v=SES.x.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+sure);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.0004,t+sure);o.connect(v).connect(dunya());o.start(t);o.stop(t+sure+.04) };
let beyazB=null; const beyaz=()=>beyazB??=(()=>{const n=Math.round(SES.x.sampleRate*6.7),b=SES.x.createBuffer(1,n,SES.x.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b})();
const hisir=(bas,sure,g,f,q=1,tip="bandpass")=>{ if(!SES.acik||!SES.x)return; const t=SES.x.currentTime+bas,n=SES.x.createBufferSource(),s=SES.x.createBiquadFilter(),v=SES.x.createGain();n.buffer=beyaz();s.type=tip;s.frequency.value=f;s.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0004,t+sure);n.connect(s).connect(v).connect(dunya());n.start(t,Math.random()*5);n.stop(t+sure+.03) };
const vur=(L,g,bas=0)=>L.forEach(([f,s,k])=>ton(f*(.97+.06*Math.random()),bas,s,g*k,"sine"));          // cansiz cisim: birbirinin kati olmayan birkac tiz birlikte soner

// carpilan madeni can: P [Hz, sonme sn, guc]; saniyede hz vurus, sur sn boyunca. okul zili ve bisiklet zili
const CAN={}; function can(ad,g,P,hz,sur,top){ if(!SES.acik||!SES.x)return; let b=CAN[ad]; if(!b){ const R=SES.x.sampleRate,n=Math.round(R*top);b=CAN[ad]=SES.x.createBuffer(1,n,R); const d=b.getChannelData(0);
    for(const[f,s,k]of P){const r=Math.exp(-1/(s*R)),w=2*Math.PI*f/R,a1=2*r*Math.cos(w),a2=-r*r,q=Math.sin(w);let y1=0,y2=0,sd=0;for(let i=0;i<n;i++){let e=0;if(i>=sd&&i<sur*R){e=.7+.6*Math.random();sd+=R/hz*(.94+.12*Math.random())}const y=e*q+a1*y1+a2*y2;y2=y1;y1=y;d[i]+=y*k}}
    let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)d[i]*=.8/m*Math.min(1,(n-i)/(R*.05)) } cal(b,g,.98+.04*Math.random(),dunya()) }

// ---------- adim: zemine gore. g: govde [Hz, sonme sn, guc] · s: surtunme [alt Hz, ust Hz, sure, guc] · t: ilk temas tiki · kum: tas/kum citirtisi
const ZEMIN={metro:[7200,1],okul:[5200,.95],sokak:[9500,.95],otobus:[9500,.95],ev:[850,1.5]};          // [suzgec Hz, guc]: ayni tas adimi; koridorda yumusak taban, otobuste lastik, evde hali
let ADM={ad:"",L:[],son:[-1,-1],sol:0};
function adimHazir(ad){ if(ADM.ad!==ad){ADM.ad=ad;ADM.son=[-1,-1]} const K=SES.b.adim; if(ADM.L.length||!K)return; const n=Math.floor(K.duration/.45+.01),R=K.sampleRate; for(let i=0;i<n;i++){const b=SES.x.createBuffer(1,Math.round(R*.45),R),q=K.getChannelData(0).subarray(Math.round(i*.45*R),Math.round(i*.45*R)+b.length);b.getChannelData(0).set(q);ADM.L.push(b)} }
function adimCal(g=.5,X=D.bx){ if(!SES.acik||!SES.x)return; const sah=SAHNEDE.has(D.faz),ad=SAHNELER[sah?D.s:D.dur].ad; if(!sah)odaKur(ad); adimHazir(ad); const L=ADM.L; if(!L.length)return; let i,n=0; do i=Math.floor(Math.random()*L.length); while(L.length>2&&ADM.son.includes(i)&&++n<20);
  ADM.son=[ADM.son[1],i]; ADM.sol^=1; const f=SES.x.createBiquadFilter(),h=dunya(1,sah?X:null); f.type="lowpass"; f.frequency.value=ZEMIN[ad][0]*(.88+.24*Math.random()); f.connect(h); cal(L[i],g*ZEMIN[ad][1]*(.80+.36*Math.random()),(ADM.sol?1:.97)*(.96+.08*Math.random()),f) }

// ---------- yerin kendi sesi: surekli katmanlar + rastgele aralikli olaylar
const YERSES={          // yalniz kaydi olmayan yerlerde: cok alcak hava sesi [Hz, Q, guc, tur, dalgalanma]
 metro:{s:[[190,.5,.012,"lowpass",.3]]}, okul:{s:[[230,.5,.020,"lowpass",.3],[620,.6,.004,"bandpass",.4]]}, sokak:{s:[[240,.5,.016,"lowpass",.6],[1100,.4,.0045,"bandpass",.8]]}, otobus:{s:[[240,.5,.016,"lowpass",.6],[1100,.4,.0045,"bandpass",.8]]}, ev:{s:[[210,.6,.012,"lowpass",.4]]} };
const ara2=(a,b)=>a+(b-a)*Math.random();
const uzakAdim=(X,n,g)=>{for(let i=0;i<n;i++)setTimeout(()=>{if(ORT&&!KRK.an?.ok)adimCal(g,X+(i*.06))},i*ara2(520,560))};
const OLAY={          // [en az, en cok saniye, ne olur]
 metro:[[14,30,()=>uzakAdim(D.kx+ara2(-5,5),4+Math.floor(Math.random()*4),.24)],[26,60,()=>yerden(D.kx+ara2(-5,5),()=>kayit("tak",ara2(.05,.11),ara2(.55,.75)))]],
 okul:[[11,26,()=>yerden(D.kx-ara2(2,5),()=>kayit("tak",ara2(.05,.13),ara2(.8,1)))],[14,30,()=>uzakAdim(D.kx-ara2(2.5,6),4+Math.floor(Math.random()*4),.24)]],          // uzakta dolap kapagi, gecenler
 sokak:[[14,30,()=>uzakAdim(D.kx-ara2(3,6),4+Math.floor(Math.random()*3),.24)]],
 otobus:[[3,9,()=>OTO.h>.3&&yerden(D.kx+ara2(-3,3),()=>kayit("tak",ara2(.03,.08),ara2(1.2,1.5)))]],          // gevsek panel
 ev:[[24,55,()=>yerden(D.kx+ara2(-3,3),()=>kayit("tak",ara2(.03,.07),ara2(.4,.55)))]] };          // eski evin oturmasi
const trenZil=()=>{for(let i=0;i<2;i++){ton(587,i*.62,1.1,.055);ton(880,i*.62,.7,.018)}};
function trenSes(gel){ if(!SES.acik||!SES.x||ORT?.ad!=="metro")return; if(!gel)yerden(2.2,trenZil); yerden(D.kx+1.6,()=>kayit(gel?"trengel":"trengit",gel?.62:.7,1,gel?0:.9)) }          // gercek kayit: gelirken yavaslar, giderken hizlanir
let ORT=null;
function ortam(){ const ad=SES.acik&&SES.x&&SAHNEDE.has(D.faz)?SAHNELER[D.s].ad:null; if((ORT?.ad??null)===ad)return;
  if(ORT){const o=ORT;ORT=null;o.z.forEach(clearTimeout);o.v.gain.setTargetAtTime(0,SES.x.currentTime,.25);setTimeout(()=>o.d.forEach(n=>{try{n.stop()}catch(e){}}),1200)} if(!ad)return;
  odaKur(ad); adimHazir(ad); kayitAl(ad); const A=SES.x,h=yol(),v=A.createGain(),d=[],z=[],o=ORT={ad,v,d,z},Q=YERSES[ad],yz=A.createGain(); yz.connect(v); v.gain.value=0;v.gain.setTargetAtTime(1,A.currentTime,.6);v.connect(h.ortam);
  const sal=(w,k,p)=>{const l=A.createOscillator(),m=A.createGain();l.frequency.value=ara2(.045,.13);m.gain.value=k*p;l.connect(m).connect(w.gain);l.start();d.push(l)};          // her katman kendi hizinda kabarip iner
  const B=SES.b,don=(ad_,k,hz,bas,pan,lp)=>{const b=B[ad_],L=DON[ad_];if(!b)return null;const n=A.createBufferSource(),w=A.createGain(),p=A.createStereoPanner?.();n.buffer=b;n.loop=true;n.loopStart=.15;n.loopEnd=.15+L;n.playbackRate.value=hz;w.gain.value=k;let u=n;if(lp){const f=A.createBiquadFilter();f.type="lowpass";f.frequency.value=lp;n.connect(f);u=f}u.connect(w);if(p){p.pan.value=pan;w.connect(p).connect(v)}else w.connect(v);n.start(0,.15+bas*L);d.push(n);return w};          // iki okuyucu, ayri hiz ve ayri kulak: tekrar duyulmaz
  if(ad==="metro"){don("metro",.36,.86,0,-.55,900);don("metro",.36,.79,.5,.55,900)}          // tunelde uzaktan gecen tren
  else if(ad==="sokak"){don("otodur",.42,.62,0,-.5,420);don("otodur",.42,.55,.5,.5,420)}          // arka caddenin ugultusu
  else if(ad==="ev"){don("otodur",.22,.5,0,-.4,240);don("otodur",.22,.44,.5,.4,240)}
  else if(ad==="otobus"){const g=[don("otogit",.0,1,0,-.4,2600),don("otogit",.0,.94,.5,.4,2600)],r=[don("otodur",.6,1,0,-.3,1500),don("otodur",.6,.95,.5,.3,1500)];if(g[0]&&r[0]){const gez=()=>{if(ORT!==o)return;const t=A.currentTime,h=Math.min(1,OTO.h);g.forEach(w=>w.gain.setTargetAtTime(.30*h,t,.5));r.forEach(w=>w.gain.setTargetAtTime(.5-.1*h,t,.5));z[9]=setTimeout(gez,350)};gez()}}
  const YG=typeof havaT==="function"&&havaT()==="yagmur"&&(ad==="sokak"||ad==="otobus")?[[2600,.35,.020,"bandpass",.25],[700,.5,.016,"bandpass",.3]]:[];          // yagmur: ince siplti + kaldirimdaki ugultu
  for(const[f,q,k,tip,p]of[...Q.s,...YG])for(const yn of[-.6,.6]){const n=A.createBufferSource(),s=A.createBiquadFilter(),w=A.createGain(),pn=A.createStereoPanner?.();n.buffer=beyaz();n.loop=true;n.playbackRate.value=ara2(.94,1.06);s.type=tip;s.frequency.value=f*ara2(.95,1.05);s.Q.value=q;w.gain.value=k*.75;sal(w,k*.75,p);n.connect(s).connect(w);if(pn){pn.pan.value=yn;w.connect(pn).connect(yz)}else w.connect(yz);n.start(0,Math.random()*6);d.push(n)}
  OLAY[ad].forEach(([a,b,f],i)=>{const kur=ilk=>z[i]=setTimeout(()=>{if(ORT!==o)return;if(!document.hidden)f();kur()},ara2(ilk?a*.3:a,ilk?b*.5:b)*1000);kur(1)});
  if(ad==="ev"){ let t=A.currentTime+.4,k=0; const say=()=>{if(ORT!==o)return;if(t<A.currentTime)t=A.currentTime+.1;while(t<A.currentTime+1.4){const s=t-A.currentTime;yerden(.18,()=>{if(!SES.b.saat)return;const n=A.createBufferSource();n.buffer=SES.b.saat;n.connect(dunya(.16));n.start(t,k*.5,.5)});k^=1;t+=1}z[8]=setTimeout(say,500)};say() } }          // duvar saati: ses saatiyle dizilir, sekmez
const sesGoster=()=>document.querySelectorAll("[data-ses]").forEach(e=>{e.querySelector(".dalga").style.opacity=SES.acik?1:.12;e.setAttribute("aria-pressed",SES.acik);e.setAttribute("aria-label",SES.acik?"Sesi kapat":"Sesi aç")});
function sesDegis(){ SES.acik=!SES.acik; try{localStorage.setItem("kelimeAviSes",SES.acik?"1":"0")}catch(e){} sesGoster(); sesBaslat(); if(SES.x){muzik();ortam()} }
document.addEventListener("visibilitychange",()=>{if(document.hidden){window.speechSynthesis?.cancel();SES.x?.suspend().catch(()=>{})}else if(SES.acik)SES.x?.resume().catch(()=>{})});
// carpmanin (multiply) duz bindirme karsiligi: telefonun ekran karti carpmada ekrani geri okur, bu ise okumaz. [r,g,b] carpan, A gucu; ust: ustune eklenen ikinci tul [r,g,b,a]
const duzSayi=(r,g,b,A=1,ust)=>{ const m=Math.min(r,g,b)/255; let al=A*(1-m),C=[r,g,b].map(v=>al>1e-4?(v/255-m)*A*.62/al*255:0); if(ust){const a2=ust[3],t=al+a2-al*a2;C=C.map((v,i)=>t>1e-4?(v*al*(1-a2)+ust[i]*a2)/t:0);al=t} return[...C,al]};
const duzRenk=(...q)=>{const[a,b,c,al]=duzSayi(...q);return`rgba(${a.toFixed(0)},${b.toFixed(0)},${c.toFixed(0)},${al.toFixed(4)})`};
const DUZR=new WeakMap(), duzResim=im=>{ let k=DUZR.get(im); if(k!==undefined)return k; try{k=document.createElement("canvas");k.width=im.width;k.height=im.height;const g=k.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);const I=g.getImageData(0,0,k.width,k.height),p=I.data;for(let i=0;i<p.length;i+=4){const q=duzSayi(p[i],p[i+1],p[i+2],p[i+3]/255);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2];p[i+3]=q[3]*255}g.putImageData(I,0,0)}catch(e){k=null} DUZR.set(im,k); return k };
