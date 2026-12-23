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

const SES={acik:(()=>{try{return localStorage.getItem("kelimeAviSes")!=="0"}catch(e){return true}})(),b:{},x:null,muzik:null,h:null};
// ---------- ses yolu.  arayuz: kuru -> cikis.  dunya: oda yankisi + yon + uzaklik -> cikis.  ortam: yerin surekli sesi -> cikis
// t: yankinin sonme suresi (sn) · tiz: tizler kac kat cabuk soner · p: yanki payi · il: ilk yansimalar (ms)
const ODA={metro:{t:1.9,tiz:.42,p:.50,il:[13,27,41,66,93]},okul:{t:1.2,tiz:.5,p:.64,il:[9,17,28,43]},sokak:{t:.35,tiz:.6,p:.68,il:[14,31,52]},otobus:{t:.16,tiz:.5,p:1.2,il:[4,8,13]},ev:{t:.33,tiz:.32,p:1.1,il:[6,12,20]}};
function odaSesi(ad){ const A=SES.x,o=ODA[ad],R=A.sampleRate,n=Math.ceil(R*o.t),b=A.createBuffer(2,n,R);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){const z=i/n,k=.75*Math.exp(-z*3/o.tiz/2.2)+.04;y+=k*(Math.random()*2-1-y);d[i]=y*Math.exp(-6.9*z)*Math.min(1,i/(R*.012))/Math.sqrt(k)*.5}
    o.il.forEach((m,j)=>{const q=Math.round(R*(m+c*1.7+Math.random())/1000);if(q<n)d[q]+=(j%2?-1:1)*1.6/(1+j*.55)})} return b }
function yol(){ if(SES.h)return SES.h; const A=SES.x,g=(k,h)=>{const n=A.createGain();n.gain.value=k;n.connect(h);return n},S=A.createDynamicsCompressor();
  S.threshold.value=-4;S.knee.value=3;S.ratio.value=20;S.attack.value=.003;S.release.value=.15; const son=g(.8,A.destination); S.connect(son);      // yalniz tepe sinirlayici; .8: sinirlayicinin kendi yukseltmesini geri alir
  const yanki=A.createConvolver(),yv=g(0,S); yanki.connect(yv); return SES.h={S,yanki,yv,gon:g(1,yanki),kuru:g(1,S),ortam:g(1,S),muzik:g(1,S),oda:null} }
function odaKur(ad){ const h=yol(); if(h.oda===ad||!ODA[ad])return; h.oda=ad; h.yanki.buffer=odaSesi(ad); h.yv.gain.value=ODA[ad].p }
let YERX=null; const yerden=(X,f)=>{const o=YERX;YERX=X;try{return f()}finally{YERX=o}};          // icinde calan her ses X metrede duyulur
function dunya(g=1,X=YERX){ const A=SES.x,h=yol(),v=A.createGain(),w=A.createGain(),u=X==null?0:X-(D.kx||0),y=1/(1+Math.max(0,Math.abs(u)-.8)*.45); v.gain.value=g*y; w.gain.value=g*Math.sqrt(y);          // uzaklasinca dogrudan ses cok, yanki az kisilir
  const p=A.createStereoPanner?.(); if(p){p.pan.value=Math.min(.8,Math.max(-.8,u/2.6));v.connect(p).connect(h.kuru)}else v.connect(h.kuru); w.connect(h.gon); const gir=A.createGain(); gir.connect(v); gir.connect(w); return gir }
function cal(b,g=1,hiz=1,h){ if(!SES.acik||!SES.x||!b)return; const k=SES.x.createBufferSource(),v=SES.x.createGain(); k.buffer=b;k.playbackRate.value=hiz;v.gain.value=g;k.connect(v).connect(h||yol().kuru);k.start();return k }
function ses(ad,g=1){ if(ad==="adim")return adimCal(g); return cal(SES.b[ad],g) }
async function sesBaslat(){ if(!SES.acik)return; const A=window.AudioContext||window.webkitAudioContext; if(!A)return; SES.x??=new A(); if(SES.x.state!=="running")SES.x.resume().catch(()=>{}); if(SES.yuk)return; SES.yuk=1;
  await Promise.all(Object.entries(VARLIK.ses).filter(([a])=>!SES.b[a]).map(async([a,u])=>{try{SES.b[a]=await SES.x.decodeAudioData(await(await fetch(u)).arrayBuffer())}catch(e){}})); SES.yuk=0; muzik(); ortam(); setTimeout(beyaz,200) }          // agir uretim, yere girmeden once ve parca parca
// gercek kayitlar yalniz o yere girilince iner: VARLIK.kayit={metro:{ort_metro:"varlik/ort_metro.mp3",adim_karo:"varlik/adim_karo.mp3"},...}, VARLIK.dongu={metro:10,...}. Inene kadar uretilen ses calar
async function kayitAl(ad){ const L=Object.entries(VARLIK.kayit?.[ad]||{}).filter(([a])=>!(a in SES.b)); if(!L.length)return; let n=0;
  await Promise.all(L.map(async([a,u])=>{SES.b[a]=null;try{SES.b[a]=await SES.x.decodeAudioData(await(await fetch(u)).arrayBuffer());n++}catch(e){}}));
  for(const a in SES.b)if(a.startsWith("ort_")&&a!=="ort_"+ad)delete SES.b[a]; if(n&&ORT?.ad===ad){ADM.ad="";ORT.ad="";ortam()} }          // bellekte tek yerin ortam kaydi durur
function muzik(){ if(!SES.x||!SES.b.muzik)return; if(SES.acik&&!SES.muzik){const k=SES.x.createBufferSource(),v=SES.x.createGain();k.buffer=SES.b.muzik;k.loop=true;v.gain.value=.4;k.connect(v).connect(yol().muzik);k.start();SES.muzik={k,v}}
  else if(!SES.acik&&SES.muzik){SES.muzik.k.stop();SES.muzik=null} if(SES.muzik)SES.muzik.v.gain.setTargetAtTime(SAHNEDE.has(D.faz)?.035:.4,SES.x.currentTime,1.2) }          // yerlerde yerin kendi sesi one cikar
const kis2=k=>{if(!SES.h||!SES.x)return;for(const n of[SES.h.ortam,SES.h.muzik])n.gain.setTargetAtTime(k,SES.x.currentTime,.15)};          // kelime okunurken ortam kisilir: soyle() cagirir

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
const ZEMIN={metro:{g:[[165,.028,.55],[430,.020,.55],[1080,.010,.40],[2450,.005,.26]],s:[1500,5200,.060,.20],t:.30,kum:0},okul:{g:[[150,.030,.55],[380,.022,.60],[920,.011,.36],[2100,.005,.22]],s:[1300,4600,.070,.26],t:.24,kum:0},
  sokak:{g:[[140,.026,.50],[520,.014,.45],[1350,.007,.30]],s:[1900,7000,.095,.30],t:.26,kum:.75},otobus:{g:[[98,.055,.60],[235,.040,.60],[610,.018,.35],[1500,.006,.14]],s:[900,3200,.060,.20],t:.14,kum:0},ev:{g:[[120,.040,.60],[290,.022,.45],[560,.012,.22]],s:[500,2100,.085,.30],t:.05,kum:0}};
let ADM={ad:"",L:[],son:[-1,-1],sol:0};
function adimUret(ad){ const A=SES.x,R=A.sampleRate,z=ZEMIN[ad],n=Math.round(R*.34),b=A.createBuffer(1,n,R),d=b.getChannelData(0),r=(a,c)=>a+(c-a)*Math.random(),on=r(.070,.105);          // topuk, on; ayak ucu
  for(const[t0,k]of[[.004,1],[on,r(.42,.62)]]){ const i0=Math.round(t0*R); for(const[f0,s0,g0]of z.g){const f=f0*r(.93,1.07),s=s0*r(.85,1.2),g=g0*k*r(.75,1.15),w=2*Math.PI*f/R,m=Math.min(n-i0,Math.round(s*7*R));for(let i=0;i<m;i++)d[i0+i]+=g*Math.sin(w*i)*Math.exp(-i/(s*R))*Math.min(1,i/(R*.0012))}
    let y=0;for(let i=0;i<R*.012&&i0+i<n;i++){const q=Math.random()*2-1;y+=.5*(q-y);d[i0+i]+=(q-y)*z.t*k*Math.exp(-i/(R*.0025))} }
  const[al,us,su,sg]=z.s,ka=1-Math.exp(-2*Math.PI*al/R),ku=1-Math.exp(-2*Math.PI*us/R),b0=Math.round((on-.02)*R),m=Math.round(su*r(.8,1.3)*R); let a1=0,a2=0,kum=0;
  for(let i=0;i<m&&b0+i<n;i++){const q=Math.random()*2-1;a1+=ku*(q-a1);a2+=ka*(a1-a2);if(z.kum){if(Math.random()<900/R)kum=Math.random()**2*2.4;kum*=1-300/R} d[b0+i]+=(a1-a2)*sg*2.2*Math.sin(Math.PI*i/m)**.7*(1-z.kum+z.kum*kum)}
  let e=0;for(let i=0;i<n;i++)e=Math.max(e,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.8/e*Math.min(1,(n-i)/(R*.02)); return b }
function adimHazir(ad){ if(ADM.ad===ad)return; ADM={ad,L:[],son:[-1,-1],sol:0}; const A=ADM,K=SES.b["adim_"+ad]||SES.b["adim_"+({metro:"karo",okul:"karo",otobus:"karo",sokak:"tas",ev:"hali"})[ad]];          // gercek kayit varsa o kesilir: 0,45 sn'lik esit parcalar
  if(K){const n=Math.floor(K.duration/.45+.01),R=K.sampleRate;for(let i=0;i<n;i++){const b=SES.x.createBuffer(1,Math.round(R*.45),R);b.getChannelData(0).set(K.getChannelData(0).subarray(Math.round(i*.45*R),Math.round(i*.45*R)+b.length));A.L.push(b)}return}
  const u=()=>{if(ADM!==A||A.L.length>=8)return;A.L.push(adimUret(ad));setTimeout(u,30)};u() }          // sekiz ayri adim, aralikli uretilir: kare dusmez
function adimCal(g=.5,X=D.bx){ if(!SES.acik||!SES.x)return; const sah=SAHNEDE.has(D.faz),ad=SAHNELER[sah?D.s:D.dur].ad; if(!sah)odaKur(ad); adimHazir(ad); const L=ADM.L; if(!L.length)return; let i,n=0; do i=Math.floor(Math.random()*L.length); while(L.length>2&&ADM.son.includes(i)&&++n<20);
  ADM.son=[ADM.son[1],i]; ADM.sol^=1; cal(L[i],g*{metro:.95,okul:.95,sokak:.95,otobus:1.1,ev:.72}[ad]*(.84+.32*Math.random()),(ADM.sol?1:.965)*(.96+.08*Math.random()),dunya(1,sah?X:null)) }

// ---------- yerin kendi sesi: surekli katmanlar + rastgele aralikli olaylar
const YERSES={          // s: hisirti katmani [Hz, Q, guc, tur, dalgalanma] · m: motor/priz ugultusu [Hz, guclar]
 metro:{s:[[210,.5,.040,"lowpass",.25],[620,.7,.040,"bandpass",.35],[2300,.6,.007,"bandpass",.3]],m:[100,[0,.0022,.0016,.0012,.0008,.0005]]},
 okul:{s:[[480,.7,.018,"bandpass",.3],[1500,.8,.006,"bandpass",.3]]},
 sokak:{s:[[260,.5,.030,"lowpass",.5],[900,.4,.016,"bandpass",.5],[4200,.7,.013,"bandpass",.85]]},
 otobus:{s:[[170,.7,.07,"lowpass",.3],[520,.8,.040,"bandpass",.35],[1700,.6,.015,"bandpass",.4]],m:[31,[.004,.012,.014,.016,.012,.014,.010,.010,.008,.009,.006,.007,.005,.006,.004,.005,.003,.004,.003,.003,.002,.003,.002,.002]]},
 ev:{s:[[260,.6,.016,"lowpass",.4],[700,.6,.008,"bandpass",.3]],m:[100,[0,.0030,.0018,.0020,.0010,.0008]]}};
const ara2=(a,b)=>a+(b-a)*Math.random();
const uzakAdim=(X,n,g)=>{for(let i=0;i<n;i++)setTimeout(()=>{if(ORT)adimCal(g,X+(i*.06))},i*ara2(520,560))};
const OLAY={          // [en az, en cok saniye, ne olur]
 metro:[[14,30,()=>uzakAdim(D.kx+ara2(-5,5),4+Math.floor(Math.random()*4),.22)]],
 okul:[[8,20,()=>yerden(D.kx-ara2(2,5),()=>{const g=ara2(.02,.045);hisir(0,.05,g*2,1800,1.2);vur([[214,.16,.9],[437,.13,1],[911,.09,.7],[1630,.06,.5],[2790,.04,.3]],g);if(Math.random()<.5)vur([[437,.09,.6],[1190,.05,.4]],g,.09)})],[14,30,()=>uzakAdim(D.kx-ara2(2.5,6),4+Math.floor(Math.random()*4),.22)]],          // uzakta dolap kapagi, gecenler
 sokak:[[4,14,()=>yerden(D.kx+ara2(-4,4),()=>{const f=ara2(3200,4600),n=2+Math.floor(Math.random()*5),g=ara2(.006,.018);for(let i=0,t=0;i<n;i++){ton(f*ara2(.95,1.08),t,ara2(.05,.09),g,"sine",f*ara2(.72,1.25));t+=ara2(.09,.24)}})],          // serce
        [14,30,()=>uzakAdim(D.kx-ara2(3,6),4+Math.floor(Math.random()*3),.2)]],          // arkadan gecen
 otobus:[[1.4,6,()=>OTO.h>.3&&yerden(D.kx+ara2(-3,3),()=>{const n=2+Math.floor(Math.random()*5);for(let i=0,t=0;i<n;i++){hisir(t,.018,ara2(.02,.06),ara2(1300,3000),4);ton(ara2(640,980),t,.03,.012,"triangle");t+=ara2(.03,.11)}})],          // tutamac ve cam tikirtisi
         [6,17,()=>{if(OTO.h<.5)return;ton(62,0,.22,.16,"sine",44);hisir(0,.12,.07,420,.8);for(let i=0;i<4;i++)hisir(.05+i*.045,.03,.05/(1+i),1500+i*350,3)}]],          // yoldaki tumsek
 ev:[[22,48,()=>{const A=SES.x,t=A.currentTime,s=ara2(5,8),n=A.createBufferSource(),f=A.createBiquadFilter(),v=A.createGain();n.buffer=beyaz();n.loop=true;f.type="lowpass";f.frequency.value=480;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.030,t+s*.45);v.gain.linearRampToValueAtTime(0,t+s);n.connect(f).connect(v).connect(dunya(1,1.8));n.start(t,Math.random()*5);n.stop(t+s)}]]};          // pencerenin disindan gecen araba
const trenZil=()=>{for(let i=0;i<3;i++)ton(1175,i*.24,.13,.05,"square")};
function trenSes(gel){ if(!SES.acik||!SES.x||ORT?.ad!=="metro")return; const A=SES.x,t=A.currentTime+(gel?0:.9),s=gel?9.4:10.5,n=A.createBufferSource(),f=A.createBiquadFilter(),v=A.createGain(); if(!gel)yerden(2.2,trenZil); n.buffer=beyaz();n.loop=true;f.type="lowpass";
  f.frequency.setValueAtTime(gel?640:150,t);f.frequency.linearRampToValueAtTime(gel?420:640,t+s*.5);f.frequency.linearRampToValueAtTime(140,t+s);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.11,t+s*(gel?.25:.45));v.gain.linearRampToValueAtTime(gel?.05:.02,t+s*.85);v.gain.linearRampToValueAtTime(0,t+s);n.connect(f).connect(v).connect(dunya(1,D.kx+1.6));n.start(t,Math.random()*5);n.stop(t+s); if(gel)yerden(D.kx+1.6,()=>{hisir(8.9,.5,.05,3200,.7);ton(1900,7.4,1.3,.006,"sine",1500)}) }          // kalkarken yukselip uzaklasir, gelirken fren ve hava sesi
let ORT=null;
function ortam(){ const ad=SES.acik&&SES.x&&SAHNEDE.has(D.faz)?SAHNELER[D.s].ad:null; if((ORT?.ad??null)===ad)return;
  if(ORT){const o=ORT;ORT=null;o.z.forEach(clearTimeout);o.v.gain.setTargetAtTime(0,SES.x.currentTime,.25);setTimeout(()=>o.d.forEach(n=>{try{n.stop()}catch(e){}}),1200)} if(!ad)return;
  odaKur(ad); adimHazir(ad); kayitAl(ad); const A=SES.x,h=yol(),v=A.createGain(),d=[],z=[],o=ORT={ad,v,d,z},Q=YERSES[ad],yz=A.createGain(); yz.connect(v); v.gain.value=0;v.gain.setTargetAtTime(1,A.currentTime,.6);v.connect(h.ortam);
  const sal=(w,k,p)=>{const l=A.createOscillator(),m=A.createGain();l.frequency.value=ara2(.045,.13);m.gain.value=k*p;l.connect(m).connect(w.gain);l.start();d.push(l)};          // her katman kendi hizinda kabarip iner
  const K=SES.b["ort_"+ad], don=(b,L,k,hz,bas,pan,hedef)=>{const n=A.createBufferSource(),w=A.createGain(),p=A.createStereoPanner?.();n.buffer=b;n.loop=true;if(L){n.loopStart=.15;n.loopEnd=.15+L}n.playbackRate.value=hz;w.gain.value=k;n.connect(w);if(p){p.pan.value=pan;w.connect(p).connect(hedef||v)}else w.connect(hedef||v);n.start(0,(L?.15:0)+bas*(L||b.duration));d.push(n);return w};
  if(K){ const L=VARLIK.dongu[ad]; don(K,L,.7,1,0,-.45); don(K,L,.7,.943,.47,.45) }          // gercek kayit: iki okuyucu, ayri hiz ve ayri kulak; 10 sn'lik parcanin tekrari duyulmaz. L: dongu boyu (dosya bundan 0,4 sn uzun)
  else { for(const[f,q,k,tip,p]of Q.s)for(const yn of[-.6,.6]){const n=A.createBufferSource(),s=A.createBiquadFilter(),w=A.createGain(),pn=A.createStereoPanner?.();n.buffer=beyaz();n.loop=true;n.playbackRate.value=ara2(.94,1.06);s.type=tip;s.frequency.value=f*ara2(.95,1.05);s.Q.value=q;w.gain.value=k*.75;sal(w,k*.75,p);n.connect(s).connect(w);if(pn){pn.pan.value=yn;w.connect(pn).connect(yz)}else w.connect(yz);n.start(0,Math.random()*6);d.push(n)} }
  if(Q.m&&!K){const[f,L]=Q.m,l=A.createOscillator(),w=A.createGain();l.setPeriodicWave(A.createPeriodicWave(new Float32Array(L.length+1),Float32Array.from([0,...L]),{disableNormalization:true}));l.frequency.value=f;w.gain.value=1;l.connect(w).connect(v);l.start();d.push(l);
    if(ad==="otobus"){const gez=()=>{if(ORT!==o)return;const t=A.currentTime,h=OTO.h,q=Math.max(0,OTO.a);l.frequency.setTargetAtTime(f*(.62+.52*h)*ara2(.97,1.03),t,.35);w.gain.setTargetAtTime(.55+.35*h+.25*q,t,.3);yz.gain.setTargetAtTime(.22+.78*h,t,.4);z[9]=setTimeout(gez,350)};gez();sal(w,1,.12)}}
  OLAY[ad].forEach(([a,b,f],i)=>{const kur=ilk=>z[i]=setTimeout(()=>{if(ORT!==o)return;if(!document.hidden)f();kur()},ara2(ilk?a*.3:a,ilk?b*.5:b)*1000);kur(1)});
  if(ad==="ev"){ let t=A.currentTime+.4,k=0; const say=()=>{if(ORT!==o)return;if(t<A.currentTime)t=A.currentTime+.1;while(t<A.currentTime+1.4){const s=t-A.currentTime;yerden(.18,()=>{if(SES.b.saat){const n=A.createBufferSource();n.buffer=SES.b.saat;n.connect(dunya(.35));n.start(t,k*.5,.5);return}hisir(s,.012,.055,k?2500:3100,3);ton(k?1480:1720,s,.035,.012,"sine");ton(k?395:440,s,.03,.014,"triangle")});k^=1;t+=1}z[8]=setTimeout(say,500)};say() } }          // duvar saati: ses saatiyle dizilir, sekmez
const sesGoster=()=>document.querySelectorAll("[data-ses]").forEach(e=>{e.querySelector(".dalga").style.opacity=SES.acik?1:.12;e.setAttribute("aria-pressed",SES.acik);e.setAttribute("aria-label",SES.acik?"Sesi kapat":"Sesi aç")});
function sesDegis(){ SES.acik=!SES.acik; try{localStorage.setItem("kelimeAviSes",SES.acik?"1":"0")}catch(e){} sesGoster(); sesBaslat(); if(SES.x){muzik();ortam()} }
document.addEventListener("visibilitychange",()=>{if(document.hidden){window.speechSynthesis?.cancel();SES.x?.suspend().catch(()=>{})}else if(SES.acik)SES.x?.resume().catch(()=>{})});
