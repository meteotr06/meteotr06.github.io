"use strict";
// Metroda isiklarin kisildigi an (kullanici, 27.12.2026: yumusak, hizli, hikayeye bagli, goze batmasin). Film YOK: sahne oyunun kendi metrosunda gecer; ogrenci, yolcular ve bakis yerinde kalir, kumanda kilitlenmez.
// Ilk kelime bulunup kart kapaninca lambalar kisilir (ray bossa o anda tren gelir) ve geri gelir, siradaki kelime parlar. Mektup basina BIR kez; hareketi azaltan cihazda ve ayar kapaliyken hic gelmez.
const KRK={acik:(()=>{try{const q=new URLSearchParams(location.search).get("korku");if(q==="izle")return true;if(q==="0"||q==="1")localStorage.setItem("kelimeAviKorku",q);return(q??localStorage.getItem("kelimeAviKorku"))!=="0"}catch(e){return true}})(),iz:/[?&]korku=izle(&|$)/.test(location.search),an:null,yer:-1,t0:0,kam:null,son:0,K:null};
const KRKSOZ="Işıklar gidip geldi. Şurada bir yazı var.", KRKSN=3.4;
// lambalarin gucu (1 tam). Iki yumusak dalma, sonra kisik bekleyis, sonra donus: saniyede en cok bir yanip sonme
const KRKEGRI=[[0,1],[.16,.62],[.34,.94],[.52,.9],[.86,.0],[2.35,.0],[2.62,.5],[2.8,.42],[3.4,1]];
const krkLamba=t=>{ if(!(t>0)||t>=KRKSN)return 1; let i=1; while(KRKEGRI[i][0]<t)i++; const[a,p]=KRKEGRI[i-1],[b,q]=KRKEGRI[i]; return p+(q-p)*yum((t-a)/(b-a)) };
const krkVar=()=>KRK.acik&&!AZ&&D.gor.krkT!==D.tur, krkGuc=()=>KRK.an?krkLamba(D.T-KRK.an.t0):1;
const krkMusait=()=>D.faz==="kes"&&!D.ara&&!D.sec&&!D.et&&!D.ip&&!N.soru&&!D.tam&&!CG.q&&!ARN.on&&D.evG==null&&!document.hidden;
function krkBasla(){ const dur=trenQ(D.T)<28; KRK.an={t0:D.T,s:0,dur}; KRK.mus=0; if(!dur)TRN.o=53.5-D.T; const z=[0,.52]; for(const b of z)yerden(D.kx-.6,()=>{hisir(b,.2,.05,3100,2.2);hisir(b+.04,.12,.035,5200,3)}) }          // tren karanligin ortasinda gorunur, sesi oyunun kendi tren sesidir
function krkBitir(tam){ const n=KRK.an; if(!n)return; KRK.an=null; if(!tam)return; D.gor[n.ok?"krkO":"krkT"]=D.tur; kaydet(); const L=KALAN(); if(D.faz!=="kes"||D.sec)return; D.dokT=D.T; if(!L.length&&!n.ok){etiketKoy(0,1.86,"Işıklar gidip geldi.",3.2,D);return}
  if(!D.yur&&L.length){ const y=kenar(),gor=e=>Math.abs(e.x-D.kx)<y-.2,uz=e=>Math.abs(e.x-D.bx),e=L.sort((p,q)=>gor(q)-gor(p)||uz(p)-uz(q))[0],pay=Math.max(0,y-.42); D.ip={e,t:D.T}; D.bak=.5; ses("kagit",.5); KRK.kam={h:gor(e)?D.kx:kis(kis(e.x,D.bx-pay,D.bx+pay),-KX,KX),t:D.T,b:D.T+5} }          // kelime ekrandaysa bakis kaymaz; degilse kayar ama ogrenci hep butun gorunur
  etiketKoy(0,1.86,n.ok?"Arkamda ayak sesi duydum. Kimse yok.":KRKSOZ,3.2,D) }
function krkAdim(){
  const dt=Math.min(.1,Math.max(0,D.T-KRK.son)); KRK.son=D.T; const K=KRK.kam; if(K){ if(D.faz!=="kes"||D.yur||!D.ip||D.T>K.b)KRK.kam=null; else{D.bak=.5;D.kx+=(K.h-D.kx)*(1-Math.exp(-dt*3*yum((D.T-K.t)/.7)))} }
  if(KRK.an){ if(KRK.an.dur)TRN.o-=dt; const t=D.T-KRK.an.t0; if(KRK.an.ok&&!N.gor)N.son=D.T; if(KRK.an.ok&&t>=KRKADIM[KRK.an.s]){const i=KRK.an.s++;adimCal(.20+.07*i,D.kx-3+.65*i)} if(D.faz!=="kes"||t<0)krkBitir(false); else if(t>=KRKSN)krkBitir(true); return }
  if(D.faz!=="kes"){KRK.yer=-1; if(D.s>=0&&SAHNELER[D.s]?.ad==="metro"&&krkVar()&&BULUNAN(D.s)>=1){const q=trenQ(D.T);if(q>=46&&q<53)TRN.o-=dt} return} const s=SAHNELER[D.s]; if(s.ad!=="metro"&&s.ad!=="okul")return; if(KRK.yer!==D.s){KRK.yer=D.s;KRK.t0=D.T} if(!KRK.K&&s.ad==="metro"&&D.T-KRK.t0>.8&&!D.yur)krkHazir();
  if(s.ad==="okul"){ if(krkOVar()&&BULUNAN(D.s)>=1&&D.T-KRK.t0>1.5&&!N.gor&&krkMusait()&&!(YLC.ad==="okul"&&YLC.b&&YLC.bas))krkOkulBasla(); return }
  const iz=KRK.iz&&!AZ;if(!iz&&(!krkVar()||BULUNAN(D.s)<1)||!s.tren||D.T-KRK.t0<1.5)return; const bos=krkMusait(); if(iz&&bos){KRK.iz=0;krkBasla();return}
  const q=trenQ(D.T); KRK.mus=bos?(KRK.mus||0)+dt:0;
  if(KRK.mus>.9&&(q<26||q>=39.5&&q<52.4))krkBasla() }
// yaklasan trenin isigi tunele duser: kalabaliktan once cizilir, baslar karanliga karismaz
function krkTunel(Q){ if(!KRK.an||KRK.an.dur)return; const t=D.T-KRK.an.t0,a=yum((t-.35)/.8)*yum((KRKSN-t)/.7); if(a<.01)return; x.save(); x.beginPath(); [[1456,300],[2106,300],[2106,1137],[1510,790],[1456,790]].forEach(([u,v],i)=>x[i?"lineTo":"moveTo"](Q(u),v)); x.closePath(); x.clip(); x.globalAlpha=a; x.globalCompositeOperation="lighter"; x.translate(Q(2106),760); x.scale(1,.52); const g=x.createRadialGradient(0,0,40,0,0,620); g.addColorStop(0,"rgba(255,238,206,.40)"); g.addColorStop(.45,"rgba(246,226,192,.24)"); g.addColorStop(.8,"rgba(238,216,182,.07)"); g.addColorStop(1,"rgba(236,214,180,0)"); x.fillStyle=g; x.fillRect(-650,-900,650,1800); x.restore() }          // yalniz peronun kenari keskin, gerisi yumusak soner
// isik katmani: lambalar, zemindeki izleri ve oda ayri ayri kararir; tren camlari, panolar ve tunel aydinlik kalir. 470x320 tuval, yalniz sahne boyunca cizilir
const KRKB=[[[106,11],[113,11],[136,61],[133,61]],[[176.4,11],[169.4,11],[146.4,61],[149.4,61]]], KRKI=[[[131.5,88],[136,88],[134,108],[128,108]],[[146.5,88],[150,88],[154,108],[148,108]]];
const KRKT=[[145.8,13],[189,13],[189,23.2],[145.8,23.2]];          // asili tabela (on katman)
const krkYol=(g,P,k)=>{g.beginPath();P.forEach(([a,b],i)=>g[i?"lineTo":"moveTo"](a*k,b*k));g.closePath()};
// degismeyen parcalar bir kez hazirlanir: taban (oda, lambalar, panolar), asili tabela, gelen trenin camlari ve perondaki isigi
function krkHazir(){ if(KRK.K)return KRK.K; const k=470/282,W=470,H=320, tuval=()=>{const c=document.createElement("canvas");c.width=W;c.height=H;return[c,c.getContext("2d")]}, ton=(r,q,b,a)=>`rgba(${Math.round(255*r)},${Math.round(255*q)},${Math.round(255*b)},${a})`;
  const leke=(g,P,renk,bul)=>{g.save();g.shadowOffsetX=2000;g.shadowBlur=bul;g.shadowColor=renk;g.fillStyle="#000";g.translate(-2000,0);krkYol(g,P,k);g.fill();g.restore()};          // yumusak kenar: her tarayicida ayni
  const[c,x0]=tuval(),[tb,g]=tuval(),[tt,gt]=tuval(),[t1,g1]=tuval(),[t2,g2_]=tuval(); const y=g.createLinearGradient(0,0,0,H); y.addColorStop(0,ton(.45,.46,.49,1)); y.addColorStop(.42,ton(.56,.57,.60,1)); y.addColorStop(.62,ton(.58,.59,.62,1)); y.addColorStop(1,ton(.53,.54,.57,1)); g.fillStyle=y; g.fillRect(0,0,W,H);
  for(const P of KRKB)leke(g,P,ton(.30,.32,.37,1),2.5); for(const P of KRKI)leke(g,P,ton(.38,.39,.42,.8),7);          // sonen lambalar ve yerdeki izleri
  leke(g,[[56,53],[69,57],[69,81],[56,83]],ton(.86,.86,.88,.95),5); leke(g,[[80,59],[87,60],[87,80],[80,80]],ton(.86,.86,.88,.95),4); leke(g,[[131,60],[146,60],[146,66],[131,66]],ton(.9,.9,.9,.9),4);          // panolar, dipteki tabela kendi isigiyla
  leke(g1,[[160,67],[210,59],[210,84],[160,76]],ton(1,.98,.93,.95),5); leke(g2_,[[164,90],[190,111],[212,111],[212,152],[190,140]],ton(.92,.90,.86,.8),14); leke(gt,KRKT,ton(.9,.9,.9,.95),3);
  return KRK.K={c,g:x0,tb,tt,t1,t2} }
function krkIsik(s,kay,o){ if(!KRK.an||s.ad!=="metro"&&s.ad!=="okul")return; const d=1-krkGuc(); if(d<.01)return; if(s.ad==="okul")return krkOkulIsik(kay,d); const k=470/282,W=470,H=320,{c,g,tb,tt,t1,t2}=krkHazir(), X=u=>540+u-1410-kay*PXM*.7, T=trenQ(D.T);
  g.globalAlpha=1; g.drawImage(tb,0,0); const gel=T<28?1:T<53?0:yum((T-53)/.9); if(gel>0){g.globalAlpha=gel;g.drawImage(t1,0,0);g.globalAlpha=gel*.8;g.drawImage(t2,0,0);g.globalAlpha=1}
  g.drawImage(tt,-.03*kay*PXM*k,0); const golge=(m)=>{const px=((540+(m-kay)*PXM)-X(0))/10*k,en=.34*PXM/10*k,q=g.createRadialGradient(0,0,en*.55,0,0,en*1.25);q.addColorStop(0,"rgba(143,145,153,1)");q.addColorStop(1,"rgba(143,145,153,0)");g.save();g.translate(px,(AYAK-.92*PXM)/10*k);g.scale(1,2.55);g.fillStyle=q;g.fillRect(-en*1.3,-en*1.3,en*2.6,en*2.6);g.restore()}; golge(o.x); if(N.gor)golge(N.bx);          // ondeki kisiye camin isigi vurmaz
  x.save(); x.globalCompositeOperation="multiply"; x.globalAlpha=d; x.imageSmoothingQuality="high"; x.drawImage(c,X(0),0,2820,1920); if(X(0)>540-VW/2||X(2820)<540+VW/2){x.fillStyle="rgb(140,142,150)";if(X(0)>540-VW/2)x.fillRect(540-VW/2-2,0,X(0)-540+VW/2+2,1920);if(X(2820)<540+VW/2)x.fillRect(X(2820),0,540+VW/2-X(2820)+2,1920)} x.restore() }
function krkGoster(){ const b=$("#korkuD"); if(!b)return; const v=KRK.acik&&!AZ; b.setAttribute("aria-pressed",v); b.disabled=AZ; b.innerHTML=`Işıkların kısıldığı sahne <em>${AZ?"kapalı (cihaz ayarı)":v?"açık":"kapalı"}</em>` }
function krkDegis(){ KRK.acik=!KRK.acik; try{localStorage.setItem("kelimeAviKorku",KRK.acik?"1":"0")}catch(e){} if(!KRK.acik)KRK.an=null; ses("tik"); krkGoster() }

// ---------- okul koridoru: isik kisilir, arkadan ayak sesi yaklasir, isik gelince kimse yoktur. Mektup basina bir kez
const krkOVar=()=>KRK.acik&&!AZ&&D.gor.krkO!==D.tur, KRKADIM=[.95,1.42,1.86,2.26];
function krkOkulBasla(){ KRK.an={t0:D.T,s:0,ok:1}; for(const b of[0,.52])yerden(D.kx,()=>hisir(b,.16,.035,3100,2.2)) }
function krkOkulIsik(kay,d){ const X=u=>540+u-1410-kay*PXM; x.save(); x.beginPath(); x.rect(540-VW/2-2,0,VW+4,1920); x.rect(X(597),98,140,60); x.clip("evenodd"); x.globalCompositeOperation="multiply"; x.globalAlpha=d;          // cikis levhasi yanik kalir
  const g=x.createLinearGradient(0,0,0,1920); g.addColorStop(0,"rgb(124,128,142)"); g.addColorStop(.6,"rgb(134,138,152)"); g.addColorStop(1,"rgb(122,126,140)"); x.fillStyle=g; x.fillRect(540-VW/2-2,0,VW+4,1920);
  for(const u of[942,2155]){const q=x.createRadialGradient(X(u),188,10,X(u),188,130);q.addColorStop(0,"rgb(120,122,130)");q.addColorStop(.3,"rgb(150,152,160)");q.addColorStop(1,"rgb(255,255,255)");x.fillStyle=q;x.fillRect(X(u)-130,58,260,260)} x.restore() }
// ---------- yaris: bir yerde gecis icin tek kelime kalinca kisa bir sure tutulur. Kart, soru, cagri ve isik sahnesinde durur. Yetisemeyene ceza yoktur. Yer ve mektup basina bir kez (baslayinca yazilir)
const HY={an:null,son:0,bas:0,seri:0,yz:"",g:0,sz:0}, HYSN=40, HYSOZ={metro:"Tren gelmeden bul",okul:"Zil çalmadan bul",sokak:"Akşam olmadan bul",otobus:"Durağa varmadan bul",ev:"Herkes uyumadan bul"};
const hyBit=()=>{const y=D.gor.yar;return y&&y.t===D.tur?y.m|0:0}, hyAk=()=>D.faz==="kes"&&!KRK.an&&!D.ara&&!N.soru&&!CG.q&&!ARN.on&&D.evG==null&&!document.hidden, hyBos=()=>hyAk()&&!D.sec&&!D.et&&!D.tam;
const hyIsik=s=>s.ad==="metro"&&!!s.tren&&krkVar()||s.ad==="okul"&&krkOVar();          // once isik sahnesi, sonra yaris
function hyYaz(){ const n=HY.an,v=n?Math.max(0,Math.ceil(n.k)):-1,yz=n?n.s+":"+v:""; if(HY.yz===yz)return; HY.yz=yz; document.body.classList.toggle("yaris",!!n); const e=$("#hySay"); if(!e)return; e.hidden=!n; if(!n)return; e.innerHTML=`<b>${HYSOZ[SAHNELER[n.s].ad]}</b><span><i><u style="width:${100*v/HYSN}%"></u></i><em>${v} sn</em></span>`; e.classList.toggle("az",v<=10); if(v<=10&&v>0)ses("saat",v<=5?.5:.3) }
function hyBasla(){ HY.an={s:D.s,k:HYSN,b:BULUNAN(D.s)}; D.gor.yar={t:D.tur,m:hyBit()|1<<D.s}; kaydet(); ses("tak",.5); etiketKoy(0,1.86,"Bir kelime kaldı!",1.8,D) }
function hySon(ok){ const n=HY.an,ad=SAHNELER[n.s].ad; HY.an=null; if(ok){ const s=Math.max(1,Math.round(HYSN-n.k)),r=D.gor.yarR,yeni=r>0&&s<r; if(!(r<=s)){D.gor.yarR=s;kaydet()} etiketKoy(0,1.86,yeni?`Yeni rekorum: ${s} saniye!`:`Yetiştim! ${s} saniyede buldum.`,3,D); ses(yeni?"bitti":"besli",.6); return }
  if(ad==="okul")can("zil",.08,[[1180,.30,.5],[2790,.22,1],[4310,.12,.6],[5900,.07,.3]],21,1.2,2.1); else if(ad==="metro")trenZil(); else ses("gecis",.5); etiketKoy(0,1.86,ad==="okul"?"Zil çaldı. Olsun, ararım yine.":"Yetişemedim. Olsun, ararım yine.",2.8,D) }
function hyAdim(){ const dt=Math.min(.1,Math.max(0,D.T-HY.son)); HY.son=D.T; if(D.faz!=="kes")HY.bas=D.T; const n=HY.an;
  if(n){ if(n.s!==D.s||!SAHNEDE.has(D.faz))HY.an=null; else if(BULUNAN(D.s)>n.b){if(hyAk()&&!D.sec)hySon(true)} else if(hyAk()&&(n.k-=dt)<=0)hySon(false) }
  else if(hyBos()&&D.T-HY.bas>2.5&&!(hyBit()>>D.s&1)&&!ANAYOK()&&BULUNAN(D.s)===GEREK(D.s)-1&&KALAN().length&&!hyIsik(SAHNELER[D.s]))hyBasla();
  const h=HY.an?1-HY.an.k/HYSN:0; HY.g+=(h-HY.g)*(1-Math.exp(-dt*(h?4:1.6))); if(HY.g<.004&&!h)HY.g=0; hyYaz() }
// yaris surerken sokakta aksam iner; her yerde son on saniyede kenarlar saniyede bir yumusakca koyulasir. Hareketi azaltan cihazda yoktur, yazilarin oldugu orta kisim acik kalir
function hyCiz(s){ if(AZ||!HY.g)return; const a=540-VW/2-2; x.save(); x.globalCompositeOperation="multiply";
  if(s.ad==="sokak"){x.globalAlpha=HY.g*.62;const g=x.createLinearGradient(0,Y0,0,Y0+VH);g.addColorStop(0,"rgb(198,150,140)");g.addColorStop(.55,"rgb(216,168,140)");g.addColorStop(1,"rgb(140,126,160)");x.fillStyle=g;x.fillRect(a,Y0-4,VW+4,VH+8)}
  const n=HY.an; if(n&&n.k<10){x.globalAlpha=.34*(.35+.65*Math.pow(Math.cos(Math.PI*n.k),2));const r=Math.hypot(VW,VH)/2,g=x.createRadialGradient(540,Y0+VH/2,r*.55,540,Y0+VH/2,r);g.addColorStop(0,"rgb(255,255,255)");g.addColorStop(1,"rgb(120,62,40)");x.fillStyle=g;x.fillRect(a,Y0-4,VW+4,VH+8)} x.restore() }
const hySeri=()=>{const n=++HY.seri; if(n>0&&n%5===0)setTimeout(()=>ses("besli",.6),350); return n>=3?` Üst üste ${n}.`:""};
