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

const SES={acik:(()=>{try{return localStorage.getItem("kelimeAviSes")!=="0"}catch(e){return true}})(),b:{},x:null,muzik:null};
function ses(ad,g=1){ if(!SES.acik||!SES.x||!SES.b[ad])return; const k=SES.x.createBufferSource(),v=SES.x.createGain();k.buffer=SES.b[ad];v.gain.value=g;k.connect(v).connect(SES.x.destination);k.start() }
async function sesBaslat(){ if(!SES.acik)return; const A=window.AudioContext||window.webkitAudioContext; if(!A)return; SES.x??=new A(); if(SES.x.state!=="running")SES.x.resume().catch(()=>{}); if(SES.yuk)return; SES.yuk=1;
  await Promise.all(Object.entries(VARLIK.ses).filter(([a])=>!SES.b[a]).map(async([a,u])=>{try{SES.b[a]=await SES.x.decodeAudioData(await(await fetch(u)).arrayBuffer())}catch(e){}})); SES.yuk=0; muzik(); ortam() }
function muzik(){ if(!SES.x||!SES.b.muzik)return; if(SES.acik&&!SES.muzik){const k=SES.x.createBufferSource(),v=SES.x.createGain();k.buffer=SES.b.muzik;k.loop=true;v.gain.value=.4;k.connect(v).connect(SES.x.destination);k.start();SES.muzik={k,v}}
  else if(!SES.acik&&SES.muzik){SES.muzik.k.stop();SES.muzik=null} if(SES.muzik)SES.muzik.v.gain.setTargetAtTime(SAHNEDE.has(D.faz)?.16:.4,SES.x.currentTime,.5) }          // yerlerde muzik kisilir, yerin kendi sesi duyulur

// o anda uretilen kisa sesler (dosya yok)
const ton=(f,bas,sure,g=.15,tip="sine",f2)=>{ if(!SES.acik||!SES.x)return; const t=SES.x.currentTime+bas,o=SES.x.createOscillator(),v=SES.x.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+sure);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.0004,t+sure);o.connect(v).connect(SES.x.destination);o.start(t);o.stop(t+sure+.04) };
let beyazB=null; const beyaz=()=>beyazB??=(()=>{const n=SES.x.sampleRate*2,b=SES.x.createBuffer(1,n,SES.x.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b})();
const hisir=(bas,sure,g,f,q=1,tip="bandpass")=>{ if(!SES.acik||!SES.x)return; const t=SES.x.currentTime+bas,n=SES.x.createBufferSource(),s=SES.x.createBiquadFilter(),v=SES.x.createGain();n.buffer=beyaz();s.type=tip;s.frequency.value=f;s.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0004,t+sure);n.connect(s).connect(v).connect(SES.x.destination);n.start(t,Math.random());n.stop(t+sure+.03) };

// yerin kendi sesi, cok hafif: metro ugultusu, sokakta kus, otobuste motor, evde saat
let ORT=null;
function ortam(){ const ad=SES.acik&&SES.x&&SAHNEDE.has(D.faz)?SAHNELER[D.s].ad:null; if((ORT?.ad??null)===ad)return;
  if(ORT){const o=ORT;ORT=null;clearInterval(o.z);o.v.gain.setTargetAtTime(0,SES.x.currentTime,.25);setTimeout(()=>o.d.forEach(n=>{try{n.stop()}catch(e){}}),1200)} if(!ad)return;
  const A=SES.x,v=A.createGain(),d=[]; let z=0; v.gain.value=0;v.gain.setTargetAtTime(1,A.currentTime,.6);v.connect(A.destination);
  const g=(f,q,k,tip)=>{const n=A.createBufferSource(),s=A.createBiquadFilter(),w=A.createGain();n.buffer=beyaz();n.loop=true;s.type=tip;s.frequency.value=f;s.Q.value=q;w.gain.value=k;n.connect(s).connect(w).connect(v);n.start();d.push(n)};
  if(ad==="metro"){g(130,.6,.10,"lowpass");g(700,.5,.008,"bandpass")}
  if(ad==="okul"){g(480,.7,.018,"bandpass");g(1500,.8,.004,"bandpass")}
  if(ad==="otobus"){g(170,.7,.13,"lowpass");const o=A.createOscillator(),s=A.createBiquadFilter(),w=A.createGain();o.type="sawtooth";o.frequency.value=47;s.type="lowpass";s.frequency.value=150;w.gain.value=.05;o.connect(s).connect(w).connect(v);o.start();d.push(o)}
  if(ad==="sokak"){g(900,.4,.007,"bandpass");z=setInterval(()=>{if(document.hidden||Math.random()<.45)return;const f=2600+Math.random()*1500,n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++)ton(f*(1+.06*Math.random()),i*.13,.09,.012,"sine",f*(1.22-.3*Math.random()))},1500)}
  if(ad==="ev"){g(220,.6,.012,"lowpass");z=setInterval(()=>{if(!document.hidden)hisir(0,.03,.018,2600,5)},1000)}
  ORT={ad,v,d,z} }
const sesGoster=()=>document.querySelectorAll("[data-ses]").forEach(e=>{e.querySelector(".dalga").style.opacity=SES.acik?1:.12;e.setAttribute("aria-pressed",SES.acik);e.setAttribute("aria-label",SES.acik?"Sesi kapat":"Sesi aç")});
function sesDegis(){ SES.acik=!SES.acik; try{localStorage.setItem("kelimeAviSes",SES.acik?"1":"0")}catch(e){} sesGoster(); sesBaslat(); if(SES.x){muzik();ortam()} }
document.addEventListener("visibilitychange",()=>{if(document.hidden){window.speechSynthesis?.cancel();SES.x?.suspend().catch(()=>{})}else if(SES.acik)SES.x?.resume().catch(()=>{})});
