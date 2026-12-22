"use strict";
// Kelime Avi: oyunun akisi ve ekranlari. (kelime.js: turlar ve kayit · yuru.js: yuruyus · ses.js: ses ve durum · sahne.js: yukleme ve cizim)

// ---------- akis
function kaydet(){ const k=kayitOku(); if(k.tur>D.tur){location.reload();return} if(k.tur===D.tur&&k.toh===D.toh){D.ana=Math.max(D.ana,k.ana);k.bul.forEach(w=>D.bul.add(w))} k.eski.forEach(w=>D.eski.add(w)); for(const a in k.ogr)if(!D.ogr[a])D.ogr[a]=k.ogr[a];          // oyun iki sekmede aciksa birbirini silmesin
  ACIK_HESAP(); kayitYaz(PAKETLE()) }
const PAKETLE=()=>({v:5,tur:D.tur,toh:D.toh,ana:D.ana,bul:[...D.bul],eski:[...D.eski],ogr:D.ogr,kisi:D.kisi,canta:D.canta,gor:D.gor});
// ogrenme kaydi: her kelime icin {i: ilk seferde bildi mi, b: basamak, g: yeniden sorulacagi gun}. Bilinen 3, 7, 21 gun sonra; bilinmeyen yarin gelir.
const GUN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5), ARALIK=[1,3,7,21];
function ogrYaz(id,ok,ilk){ const q=D.ogr[id]; if(ilk){if(!q)D.ogr[id]={i:ok?1:0,b:ok?1:0,g:GUN()+(ok?3:1)}} else {const z=q||{i:0,b:0,g:0};if(!ok){z.b=0;z.g=GUN()+1}else if(GUN()>=z.g){z.b=Math.min(3,z.b+1);z.g=GUN()+ARALIK[z.b]}D.ogr[id]=z} kaydet() }
const GELEN=()=>BULUNANLAR().filter(w=>!D.ogr[w.k]||GUN()>=D.ogr[w.k].g);
// 28 kelime bitince: bulunanlar sozlukte kalir, siradaki 28 kelime yerlere rastgele dagilir. 19. turdan sonra basa doner.
function yeniTur(){ if(HEPSI()<TOPLAM())return; for(const w of TURKEL[havuzNo(D.tur)])D.eski.add(w.k); kaydet(); D.tur++;D.toh=Math.floor(Math.random()*2**31);D.ana=0;D.acik=0;D.bul=new Set();D.dur=0;D.s=0;D.hz=-1; for(const s of SAHNELER)if(s.ham)birak(s); turKur(D.tur,D.toh); for(const s of SAHNELER){s.v=VARLIK.yer[s.ad].bilgi;s.plan=s.plang=null} D.gor.gordu=D.tur; kayitYaz(PAKETLE()); ses("bravo"); window.TUMU=arkaYukle(); git("mektup") }
function git(f){ try{if(f!=="yol"&&!history.state?.ic)history.pushState({ic:1},"");else if(f==="yol"&&history.state?.ic&&!D.geri)history.back()}catch(e){} window.speechSynthesis?.cancel(); D.degis=performance.now(); if(!SAHNEDE.has(D.faz))D.girT=D.T; D.faz=f; D.t=0; D.kapa=null; D.et=null; D.acT=null; if(f!=="yakin")D.th=null;
  if(f==="mektup")mektupKur(); if(f==="plan"){D.tBekle=0;ses("cevir",.6)} if(f==="merak")D.balonSes=0; if(f==="gir")N.gor=0; if(f==="yol"){D.git=-1;D.kap=-1;D.yukHata=0;N.gor=0;D.gelen=BULUNANLAR().length>2?GELEN().length:0;if(D.dur>D.acik)D.dur=kis(D.acik,0,SON())} muzik();ortam(); if(D.kisiDeg&&f!=="kisi"){D.kisiDeg=0;window.TUMU=arkaYukle()} }
function yereGit(i){ if(i>SON()||i>D.acik)return; ses("tik");sesBaslat(); D.hedef=D.dur=i;D.git=D.t;D.yukHata=0;D.hz=-1;hazirla(i).then(()=>{D.hz=i},()=>{if(D.faz==="yol"&&D.hedef===i){D.git=-1;D.yukHata=1}}) }
function durakSec(i){ if(D.git>=0)return; if(i>D.acik){uyar(`Önce ${SAHNELER[D.acik].icin} 3 kelime bul.`,i);return} ses("tik"); D.dur=i; D.yukHata=0 }
function ekranAc(f){ ses("tik");sesBaslat();git(f);if(f==="hatirla")hatirlaBasla();if(f==="sozluk")sozlukCiz() }
function cevap(ok){ const s=SAHNELER[D.s],t=D.t-.25; D.kalan=t<4?4-t:null; D.sezS=ok?"Doğru bildin.":`Olmadı. Doğrusu: ${s.bugun}.`; ogrYaz(s.kelime,ok,1); D.gor.plan=1; git("panel"); ses(ok?"bravo":"cevir") }
function devam(){ if(D.faz==="panel"&&D.t>.5){ const V=D.v; if(!GEZI.every(a=>V.og[a])){$("#devam").textContent="Yükleniyor…";V.al(GEZI).then(()=>{if(D.faz==="panel")devam()},()=>{$("#devam").textContent="Açılmadı. Yeniden dene"});return} ses("bravo",.8); D.ana=Math.max(D.ana,D.s+1);if(!D.gor.kes){D.gor.kes=1;D.ilk=D.T}kaydet();D.bx=DURX;D.kayPanel=1;kesBasla() }
  else if(D.faz==="yakin"&&!D.th&&D.kapa==null&&D.t>.9&&D.t-(D.acT??-9)>.45){D.kapa=D.t;ses("tik")} }
function adim(dt){ D.T+=dt; D.t+=dt; if(D.tBekle!=null)D.tBekle+=dt; const f=D.faz;
  if(f==="yol"&&D.git>=0){ if(D.kap<0&&D.hz===D.hedef&&D.t-D.git>.9){D.kap=D.t;ses("gecis",.7)} if(D.kap>=0&&D.t-D.kap>.32){D.s=D.hedef;D.bx=DURX;D.yon=1;D.yur=null;D.hx=null;D.bosT=D.T;if(D.ana>D.s)kesBasla();else git("gir")} }
  else if(f==="gir"&&D.t>=yGir(D.v,BAKIS()).n+.75)git("plan"); else if(f==="plan"&&D.t>=PLAN())git("merak");
  else if(f==="merak"&&(D.balonSes===0&&D.t>.3||D.balonSes===1&&D.t>1.2)){D.balonSes++;ses("pop")}
  if(D.faz==="kes"){kesAdim(dt);arkadasAdim(dt)} else if(D.faz==="yakin"){if(D.yur)yAdim(D,dt);if(N.gor)arkadasAdim(dt);if(D.kapa!=null&&D.t-D.kapa>.45){D.kapa=null;D.sec=null;const y=D.yeni;D.yeni=false;git("kes");D.dokT=D.T;if(y&&BULUNAN(D.s)===HER(D.s)){ses("bravo");D.tam=D.T}}} }
const BAKIS=()=>"_"+(SAHNELER[D.s].v?.bakis||"yukari");
function hareket(){ const s=D.t,f=D.faz,yon=BAKIS(),V=D.v,seri=(a,fps,t,don)=>{if(!V.og[a]?.im[0]&&V.seri["bekle"+yon])a="bekle"+yon;const n=V.seri[a].n,k=Math.floor(Math.max(0,t)*fps);return[a,don?k%n:Math.min(n-1,k)]};
  if(f==="gir"){ const G=yGir(V,yon); return s<G.n?G.oku(s):{x:DURX,k:seri("bak"+yon,24,s-G.n)} }
  if(f==="plan"||f==="merak"&&s<.25)return{x:DURX,k:seri("bekle"+yon,15,D.tBekle,1)};
  if(f==="merak"){ const t=s-.25; return t<4?{x:DURX,k:seri("dusun"+yon,15,t)}:{x:DURX,k:seri("bekle"+yon,15,t-4,1)} }
  if(f==="panel")return D.kalan!=null&&s<D.kalan?{x:DURX,k:seri("dusun"+yon,15,4-D.kalan+s)}:{x:DURX,k:seri("bekle"+yon,15,s-(D.kalan||0),1)};
  return{x:DURX,k:seri("bekle"+yon,15,D.T,1)} }

// ---------- gez, dokun, bul
function kesBasla(){ N.gor=0;N.son=D.T-13; git("kes"); D.hx=null; D.yur=null; D.sec=null; D.ip=null; D.tam=null; D.bak=0; D.dokT=D.T; D.kx=GENIS&&D.kayPanel?KX:kis(D.bx*.7,-KX,KX); D.kayPanel=0; window.TUMU=arkaYukle() }
function kesAdim(dt){ const r=yAdim(D,dt); if(r&&D.sec&&D.faz==="kes"){ const yeni=!D.sec.ana&&!D.bul.has(D.sec.k); git("yakin"); D.yeni=yeni; tahminKur(yeni); ses(yeni?"pop":"ac"); if(yeni){D.bul.add(D.sec.k);kaydet()} return }
  D.bak=Math.max(0,(D.bak||0)-dt); if(D.bak<=0){let h=D.bx+.32*D.yon; if(D.ip&&D.T-D.ip.t<2.6)h=D.ip.e.x; h=kis(h,-KX,KX); D.kx+=(h-D.kx)*(1-Math.exp(-dt*3.2))} }
const kesDurus=()=>D.tam!=null&&!D.yur&&D.T-D.tam<28/24?{x:D.bx,yon:D.yon,k:["anla_karsi",Math.min(27,Math.floor((D.T-D.tam)*24))]}:{x:D.bx,yon:D.yon,k:yDurus(D)};
function yuruHedef(h){ D.sec=null; D.hx=kis(h,-YSINIR,YSINIR); D.bak=0 }
function kesDokun(px,py){ const xm=(px-TG/2)/OL/PXM+D.kx, Y=py/OL+Y0, ym=(AYAK-Y)/PXM, s=SAHNELER[D.s]; let en=null,ed=9; D.dokT=D.T; sesBaslat();
  for(const e of s.ek){const w=e.h*e.im.width/e.im.height/2+.10,h=e.h/2+.10,dx=Math.abs(xm-e.x),dy=Math.abs(ym-e.y);if(dx<w&&dy<h&&dx+dy<ed){en=e;ed=dx+dy}}
  const q=s.esya; if(!en&&q&&D.ana>D.s&&Math.abs(xm-q.x)<q.w/2+.06&&Math.abs(ym-q.y)<q.h/2+.06)en=s.anaE??={ana:1,...KEL.get(s.kelime),...q};          // mektup kelimesinin kendisi: bilgisi yeniden acilir
  if(en){ses("tik");D.sec=en;const u=Math.abs(D.bx-en.x);D.hx=!D.yur&&u>.32&&u<.95?D.bx:kis(en.x+(D.bx<en.x?-.6:.6),-YSINIR,YSINIR);D.bak=0;return}
  if(N.gor&&Math.abs(xm-N.bx)<.34&&ym>-.12&&ym<1.8&&Math.abs(N.bx-D.bx)>.2){arkadasDokun();return}
  if(!objDokun(xm,Y))yuruHedef(xm) }
const KALAN=()=>SAHNELER[D.s].ek.filter(e=>!D.bul.has(e.k));
function ipucu(e){ const k=KALAN(); if(!k.length)return; k.sort((a,b)=>Math.abs(a.x-D.bx)-Math.abs(b.x-D.bx)); D.ip={e:e||k[0],t:D.T}; D.bak=0; D.dokT=D.T; ses("cevir",.7) }
const kenar=()=>VW/2/PXM, SAGDA=()=>D.kx<KX-.05&&KALAN().some(e=>e.x-.05>D.kx+kenar()), SOLDA=()=>D.kx>-KX+.05&&KALAN().some(e=>e.x+.05<D.kx-kenar());          // gorunmeyen tarafta kelime var mi
function kesCiz(){ const o=kesDurus(); if(D.faz==="kes"){sahneCiz(D.s,o,D.kx);return}
  const PW=GENIS?390*MK*TG/innerWidth/OL:0; if(D.sec.ana){const q=D.kapa!=null?1-yum((D.t-D.kapa)/.45):yum(D.t/.6);sahneCiz(D.s,o,D.kx);x.globalAlpha=q;planCiz(SAHNELER[D.s],D.t,-PW/2);x.globalAlpha=1;return}
  const e=D.sec,q=D.kapa!=null?1-yum((D.t-D.kapa)/.45):yum(D.t/.75),zf=kis(520/(e.h*PXM),1.5,4.6),z=ara(1,zf,q),X=540+(e.x-D.kx)*PXM,Y=AYAK-e.y*PXM, sol=540-VW/2, sag=540+VW/2-PW, iL=540-1410-D.kx*PXM, yatay=k=>kis(540-PW/2,sag-(iL+2820-X)*k,sol+(X-iL)*k), HX=yatay(z), HY=kis(GENIS?Y0+VH/2:Y0+430,Y0+VH-(1920-Y)*z,Y0+Y*z);
  const ob=yatay(zf)+(540+(D.bx-D.kx)*PXM-X)*zf,yr=.26*PXM*zf,ic=(Math.min(ob+yr,sag)-Math.max(ob-yr,sol))/(2*yr); if(Math.abs(D.bx-e.x)<.42&&e.y-e.h/2<1.7||ic<.8)o.sol=1-q;          // ogrenci esyanin tam onundeyse yakin planda aradan cekilir
  x.save(); x.translate(ara(X,HX,q),ara(Y,HY,q)); x.scale(z,z); x.translate(-X,-Y); sahneCiz(D.s,o,D.kx,q); x.restore() }

// ---------- yoldan gecen arkadas: dokununca durur, bir ipucu verir
const N={v:null,gor:0,bx:-9,yon:1,son:-9}, NEREDE={afis:"afişe",bilet:"yerdeki bilete",cikartma:"çıkartmaya",not:"not kâğıdına",kagit:"asılı kâğıda",kart:"karta",tabela:"tabelaya",kitap:"kitaba",levha:"levhaya",plak:"plağa"};
function arkadasAdim(dt){ if(!N.gor){ if(!N.v||SAHNELER[D.s].ad==="ev"||D.T-N.son<20)return; const y=Math.random()<.5?1:-1; Object.assign(N,{gor:1,bx:-4.35*y,yon:y,hx:4.35*y,sec:null,yur:null,konus:null,son:D.T,bk:null}); return }
  const r=yAdim(N,dt,0); if(N.konus===-1&&r===2){N.konus=D.T;const k=KALAN().sort((a,b)=>Math.abs(a.x-N.bx)-Math.abs(b.x-N.bx))[0]; etiketKoy(0,1.86,k?`Şu ${NEREDE[k.tip]} baktın mı?`:"Buradaki kelimeleri bitirmişsin!",3.4,N); if(k)ipucu(k)}
  else if(N.konus>0&&D.T-N.konus>3.2){N.konus=null;N.hx=4.35*N.yon} else if(N.konus==null&&r===2){N.gor=0;N.son=D.T} }
function arkadasDokun(){ if(N.konus!=null||Math.abs(N.bx)>3.4)return; ses("tik"); N.konus=-1; N.hx=N.bx+.45*N.yon }

// ---------- tahmin: yeni bulunan kelimede anlam hemen soylenmez, once cumleden tahmin edilir. Yanlisin cezasi yok.
function tahminKur(yeni){ D.th=null; if(!yeni)return; const e=KEL.get(D.sec.k); D.th={...soruYap(e),c:-1}; $("#tCumle").innerHTML=e.cumle; tahminCiz() }
function tahminCiz(){ const q=D.th; $("#tSik").innerHTML=q.sik.map((a,i)=>`<button class="sik ${q.c>=0?(a===q.dog?"d":i===q.c?"y":"p"):""}" data-tah="${i}">${a}</button>`).join("") }
function tahminSec(i){ const q=D.th; if(!q||q.c>=0||D.t<.7)return; q.c=i; q.t=D.t; const ok=q.sik[i]===q.dog; D.sezS=ok?"Doğru bildin.":`Olmadı. Doğrusu: ${q.dog}.`; ogrYaz(q.w.k,ok,1); ses(ok?"bravo":"cevir"); if(ok)navigator.vibrate?.(15); tahminCiz() }

// ---------- tekrar: bulunan kelimelerden kisa sinav
const soruYap=w=>({w,tur:0,dog:w.bugun,sik:karistir([w.bugun,...karistir(w.yanlis).slice(0,2)])});
function kelimeSor(w,tur){const y=[];for(const a of [...karistir(TURKEL[w.tur]),...karistir([...KEL.values()])]){if(y.length===2)break;if(a.k!==w.k&&!y.includes(a)&&!(tur===2&&fiil(a.k)!==fiil(w.k))&&!yakin(a,w)&&!y.some(b=>yakin(a,b)))y.push(a)}return{w,tur,dog:w.k,sik:karistir([w.k,...y.map(a=>a.k)])}}
const yalin=w=>(/<b>(.*?)<\/b>/.exec(w.cumle)?.[1]||"").toLocaleUpperCase("tr")===w.k;          // cumlede eksiz geciyorsa bosluk doldurma sorulabilir
function hatirlaBasla(){const L=BULUNANLAR(),g=GELEN(),gk=new Set(g.map(w=>w.k)),K=L.filter(w=>!gk.has(w.k)),zor=w=>D.ogr[w.k]?.b===0,S=karistir([...karistir(g),...karistir(K.filter(zor)),...karistir(K.filter(w=>!zor(w)))].slice(0,5));D.q=L.length<3?null:{L:S.map((w,i)=>i%3===0?soruYap(w):kelimeSor(w,i%3===2&&yalin(w)?2:1)),i:0,d:0,c:-1,y:[]};hatirlaCiz()}
function hatirlaCiz(){const q=D.q,K=$("#hIc");if(!q){const n=BULUNANLAR().length;K.innerHTML=`<p class="hb">Bulduğun kelimeler burada sorulur.</p><p class="hk">Önce en az 3 kelime bul. ${n?`Şu an ${n} kelimen var.`:"Henüz kelimen yok."}</p><button class="dugme" data-ekran="yol">Kelime aramaya git</button>`;return}
  if(q.i>=q.L.length){const y=[...new Set(q.y)],ad=y.length>1?y.slice(0,-1).join(", ")+" ve "+y[y.length-1]:y[0];K.innerHTML=`<p class="hs">${q.d} / ${q.L.length}</p><p class="hb">${q.d===q.L.length?"Hepsini hatırladın.":q.d>=q.L.length/2?"İyi gidiyorsun.":"Kelimelerine bir daha bak, sonra yine dene."}</p>${y.length?`<p class="hk">${ad} yarın yine gelecek.</p>`:""}<button class="dugme" data-h="yeni">Yeniden dene</button>`;return}
  const s=q.L[q.i],w=s.w;K.innerHTML=`<div class="hn">${q.L.map((_,i)=>`<i class="${i<q.i?(q.y.includes(q.L[i].w.k)?"y":"g"):i===q.i?"a":""}"></i>`).join("")}</div><p class="hk">${["Bugün bunun yerine ne deriz?","Hangi kelimenin anlamı bu?","Boşluğa hangisi gelir?"][s.tur]}</p>${s.tur===0?`<canvas class="tb hw" data-k="${w.k}"></canvas>`:`<p class="hb">${s.tur===1?w.anlam:w.cumle.replace(/<b>.*?<\/b>/,'<span class="bos">&nbsp;</span>')}</p>`}${s.sik.map((a,i)=>`<button class="sik ${q.c>=0?(a===s.dog?"d":i===q.c?"y":"p"):""}" data-sik="${i}">${a}</button>`).join("")}<p class="hc" aria-live="polite">${q.c>=0?(s.tur===0?w.cumle:`<b>${w.k}</b>: ${w.bugun}`):"&nbsp;"}</p>${q.c>=0?`<button class="dugme" data-h="ileri">${q.i+1<q.L.length?"Sonraki soru":"Sonuca bak"}</button>`:""}`;tebesirCiz(K)}
function sikSec(i){const q=D.q;if(!q||q.c>=0||q.i>=q.L.length)return;q.c=i;const s=q.L[q.i],ok=s.sik[i]===s.dog;if(ok)q.d++;else q.y.push(s.w.k);ogrYaz(s.w.k,ok);ses(ok?"ac":"cevir");hatirlaCiz()}

// ---------- mektup: turun basindaki soru, sonundaki cevap. Yerlerde bulunan ana kelimeler yesile doner, dokununca bugunku karsiligi gorunur.
const COZ=form=>{const f=kucult(form).slice(0,4),i=SAHNELER.findIndex(s=>kucult(s.kelime).slice(0,4)===f);return i>=0&&D.ana>i};
function mektupKur(){ D.mk={son:D.ana>SON(),ac:new Set()}; mektupCiz() }
function mektupCiz(){ const m=D.mk,L=mektupu(D.tur),say=L.filter(p=>p[1]).length,bit=m.ac.size===say,kalan=TOPLAM()-HEPSI(),coz=L.filter(p=>p[1]&&(m.son||COZ(p[1]))).length;
  $("#mkUst").textContent=m.son?"Artık mektubu okuyabilirim.":D.tur===1?"Dedem bana eski kelimelerle bir mektup yazmış.":`Dedemden ${D.tur}. mektup geldi.`;
  $("#mkYazi").innerHTML="<p>Sevgili torunum,</p><p>"+L.map(([a,k,b],i)=>a+(!k?"":m.son||COZ(k)?`<button class="mk${m.ac.has(i)?" ac":""}" data-mk="${i}">${m.ac.has(i)?b:k}</button>`:`<b>${k}</b>`)).join("")+'</p><p class="imza">Deden</p>';
  $("#mkAlt").textContent=!m.son?(coz?`${coz} kelimeyi çözdün. Kırmızı olanlar kaldı.`:"Kırmızı yazılı beş kelimeyi bilmiyorum. Gezip bulmam gerek."):!bit?"Yeşil kelimelere dokun, bugünkü karşılıkları görünsün.":kalan?`${HEPSI()} kelime buldun. Hepsini bulunca yeni mektup gelir.`:`${TOPLAM()} kelimenin hepsini buldun. Hepsi sözlüğünde duruyor.`;
  $("#mkD").innerHTML=!m.son?`<button class="dugme" data-ekran="${D.kisi?"yol":"kisi"}">${coz?"Aramaya devam et":"Aramaya başla"}</button>`:bit&&!kalan?'<button class="dugme" data-yenitur>Yeni mektubu aç</button><div class="iki"><button class="dugme ince" data-gonder>Arkadaşına gönder</button><button class="dugme ince" data-ekran="yol">Yerlere dön</button></div>':bit?`<button class="dugme" data-ekran="yol">Kalan ${kalan} kelimeyi ara</button>`:'<button class="dugme ince" data-ekran="yol">Yerlere dön</button>' }
function mektupDokun(i){ const m=D.mk; if(!m||m.sonI===i&&performance.now()-m.sonT<350)return; m.sonI=i;m.sonT=performance.now(); if(m.ac.has(i))m.ac.delete(i);else m.ac.add(i); ses(m.ac.size===mektupu(D.tur).filter(p=>p[1]).length?"bravo":"pop",.8); mektupCiz() }
let uyS=0; function uyar(t,i){ const u=$("#uyari"),sil=()=>document.querySelectorAll(".uy").forEach(q=>q.classList.remove("uy")); u.textContent=t; u.hidden=false; sil(); document.querySelector(`[data-durak="${i}"]`)?.classList.add("uy"); clearTimeout(uyS); uyS=setTimeout(()=>{u.hidden=true;sil()},2400) }

// ---------- sozluk: bulduklarim + butun sozluk
const SZ=SOZLUK.map(w=>({k:w.k,bugun:w.bugun,anlam:w.anlam,cumle:w.cumle,alt:w.tur+(w.koken?" · "+w.koken:"")})), sade=t=>kucult(t).replace(/[âîûığüşöç]/g,h=>({â:"a",î:"i",û:"u",ı:"i",ğ:"g",ü:"u",ş:"s",ö:"o",ç:"c"})[h]);
let SEK="ben"; const YERDE={afis:"bir afişte",bilet:"yerdeki bir bilette",cikartma:"bir çıkartmada",not:"bir not kâğıdında",kagit:"asılı bir kâğıtta",kart:"bir kartta",tabela:"bir tabelada",kitap:"bir kitabın kapağında",levha:"duvardaki bir levhada",plak:"bir plak kapağında"}, YERDE2={metro:"yerdeki gazetede",okul:"kara tahtada",sokak:"duvarda",otobus:"camın üstündeki afişte",ev:"raftaki bir kitapta"};
let tumSz; const TUMSZ=()=>tumSz??=[...SZ,...[...KEL.values()].filter(w=>!SZ.some(q=>q.k===w.k))];          // genel sozluk + oyundaki butun kelimeler
const SAKLI=()=>{const m=new Map();SAHNELER.forEach((s,i)=>{if(D.ana<=i)m.set(s.kelime,`${s.icin}, ${YERDE2[s.ad]}`);for(const e of s.ek)if(!D.bul.has(e.k))m.set(e.k,`${s.icin}, ${YERDE[e.tip]}`)});for(const w of BULUNANLAR())m.delete(w.k);return m};
function sozlukCiz(){ const a=sade($("#ara").value.trim()),ben=BULUNANLAR(),sakli=SAKLI(),bk=new Set(ben.map(w=>w.k)),her=[...ben,...TUMSZ().filter(w=>!bk.has(w.k))].sort((p,q)=>p.k.localeCompare(q.k,"tr")),L=SEK==="ben"?ben:her,sira=w=>Math.min(...[w.k,sakli.has(w.k)?"":w.bugun].map(z=>{const q=sade(z);return q===a?0:q.startsWith(a)?1:2})),B=a?L.filter(w=>sade(w.k).includes(a)||!sakli.has(w.k)&&sade(w.bugun).includes(a)).sort((p,q)=>sira(p)-sira(q)):L;
  document.querySelectorAll("[data-sek]").forEach(e=>{const s=e.dataset.sek===SEK;e.classList.toggle("a",s);e.setAttribute("aria-pressed",s)}); $('[data-sek="ben"]').textContent=`Bulduklarım (${ben.length})`; $('[data-sek="her"]').textContent=`Bütün sözlük (${her.length})`;
  const kart=w=>`<button class="kart" aria-expanded="false" data-kart="${w.k}"><b>${w.k}</b><i>${sakli.has(w.k)?"oyunda saklı":w.bugun}</i></button>`; let ic="";
  if(!B.length)ic=`<p class="bosluk">${a?([...sakli.keys()].some(k=>sade(KEL.get(k).bugun).includes(a))?"Bu anlama gelen kelime yerlerden birinde saklı. Onu oyunda bul.":SEK==="ben"&&TUMSZ().some(w=>sade(w.k).includes(a)||sade(w.bugun).includes(a))?"Bunu henüz bulmadın. Bütün sözlüğe bak.":"Bu kelime sözlükte yok."):"Henüz kelime yok. İlk kelimeni metroda bulacaksın."}</p>`;
  else if(SEK==="ben"&&!a){ SAHNELER.forEach((s,i)=>{const G=B.filter(w=>w.yer===i),n=HER(i)-G.length;if(G.length)ic+=`<h2>${s.yer}<span>${n?n+" kelime daha saklı":"hepsi tamam"}</span></h2>`+G.map(kart).join("")}); const E=B.filter(w=>w.yer==null);if(E.length)ic+=`<h2>Önceki mektuplardan<span>${E.length} kelime</span></h2>`+E.map(kart).join("") }
  else ic=B.map(kart).join("");
  if(!a){const g=GUNUN(sakli);ic=`<h2>Bugünün kelimesi</h2>`+kart(g)+(SEK==="her"?`<h2>Bütün kelimeler<span>${B.length} kelime</span></h2>`:"")+ic}
  $("#szL").innerHTML=ic; if(!a&&SEK==="her")kartAc($("#szL .kart")) }
const GUNUN=(sakli=SAKLI(),t=new Date())=>{const g=Math.floor((t-t.getTimezoneOffset()*6e4)/864e5);for(let i=0;;i++){const w=SZ[(g*89+i)%SZ.length];if(!sakli.has(w.k))return w}};          // her gun baska bir kelime (89 ile 317 aralarinda asal: 317 gun yinelenmez); oyunda sakli olan gosterilmez
async function gonder(e){ const u=location.protocol==="https:"?location.origin+location.pathname:"https://meteotr06.github.io/kelime-avi/",m=`Kelime Avı’nda ${BULUNANLAR().length} eski kelime buldum. Sen kaçını biliyorsun?`; ses("tik"); try{if(navigator.share)await navigator.share({title:"Kelime Avı",text:m,url:u});else{await navigator.clipboard.writeText(m+" "+u);e.textContent="Bağlantı kopyalandı"}}catch(h){if(h?.name!=="AbortError")e.textContent="meteotr06.github.io/kelime-avi"} }
function kartAc(e){ const y=e.nextElementSibling; if(y?.classList.contains("kac")){y.remove();e.setAttribute("aria-expanded",false);return} const k=e.dataset.kart,nerede=SAKLI().get(k),ben=BULUNANLAR().some(w=>w.k===k),w=ben?KEL.get(k):SZ.find(q=>q.k===k)||KEL.get(k),alt=SZ.find(q=>q.k===k)?.alt,d=document.createElement("div");
  e.setAttribute("aria-expanded",true); d.className="kac"; d.innerHTML=nerede?`<p>Bu kelime ${nerede} yazılı. Bulunca anlamı burada açılır.</p>`:`<h3>Anlamı</h3><p>${w.anlam}</p><h3>Cümle içinde</h3><p>${w.cumle}</p>${w.kul?`<h3>Nerede kullanılır?</h3><p>${w.kul}</p>`:""}${w.not?`<h3>Aklında kalsın</h3><p>${w.not}</p>`:""}${alt?`<p class="koken">${alt}</p>`:""}<button class="dinle" data-dinle="${w.k}. ${w.anlam}">Dinle</button>`; e.after(d) }

// ---------- yer secme ekrani: ustte secili yer, icinde ogrenci; altta bes yer
let yolSon=""; const HERO={x0:560,y0:60,en:1700,boy:1250}, YK={v:null,bk:null};          // kucuk_ resimlerinin sahnedeki yeri
const KILIT='<svg viewBox="0 0 24 24"><path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z"/></svg>', TIK='<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg>';
function yolCiz(){ const i=D.dur,s=SAHNELER[i],bek=D.git>=0&&D.hz!==D.hedef&&D.t-D.git>1.2,im=[MG,M,i,D.acik,D.ana,HEPSI(),D.tur,D.git>=0,bek&&YUZDE(D.hedef),D.yukHata,D.gelen].join("|");
  if(yolSon!==im){ yolSon=im; const b=BULUNAN(i),h=HER(i),bitti=HEPSI()===TOPLAM(); if($("#hRes").dataset.a!==s.ad){$("#hRes").dataset.a=s.ad;$("#hRes").src=SUR(ADR(`varlik/kucuk_${s.ad}.jpg`))} yaz("#hAd",s.yer); yaz("#hSay",b===h?"Hepsi bulundu":b?`${b} / ${h} kelime`:`${h} kelime saklı`);
    $("#duraklar").innerHTML=SAHNELER.map((q,j)=>{const kil=j>D.acik,tam=BULUNAN(j)===HER(j);return`<button class="dur${kil?" kil":""}${tam?" bit":""}${j===i?" sec":""}" data-durak="${j}" aria-label="${q.yer}, ${kil?"kilitli":BULUNAN(j)+" / "+HER(j)+" kelime"}"><span class="res"><img alt="" src="${SUR(ADR(`varlik/kucuk_${q.ad}.jpg`))}">${kil?KILIT:tam?TIK:""}</span><b>${q.yer.split(" ")[0]}</b></button>`}).join("");
    yaz("#gitD",D.yukHata?"Açılmadı. Yeniden dene":bek&&YUZDE(D.hedef)<100?`Yükleniyor… %${YUZDE(D.hedef)}`:D.git>=0?"Yoldayım…":s.git); yaz("#mkAd",bitti?"Mektup tamam, aç ve oku":D.ana>SON()?"Mektubu oku":D.tur+". mektup"); yaz("#mkSay",`${HEPSI()} / ${TOPLAM()} kelime`); $("#mkDol").style.width=100*HEPSI()/TOPLAM()+"%"; $("#mkSer").classList.toggle("parla",bitti); const g=$('#alt [data-ekran="hatirla"] u'); g.hidden=!D.gelen; g.textContent=D.gelen>9?"9+":D.gelen }
  const k=$("#mini"),w=k.clientWidth,h=k.clientHeight,q=Math.min(3,(devicePixelRatio||1)*MK); if(!w)return; if(k.width!==Math.round(w*q)||k.height!==Math.round(h*q)){k.width=Math.round(w*q);k.height=Math.round(h*q)} const g=k.getContext("2d"),z=Math.max(w/HERO.en,h/HERO.boy),V=D.v; g.setTransform(q,0,0,q,0,0); g.clearRect(0,0,w,h);
  let mx=1410+DURX*PXM,kr=yDurus({v:V}); if(D.git>=0){const m=(D.t-D.git)*60*TEMPO,sag=HERO.x0+HERO.en+190,sol=HERO.x0-190;mx+=m/64*V.adim*PXM;while(mx>sag)mx-=sag-sol;kr=["yuru",Math.floor(m)%64];YK.v=V;yBas(YK,kr,.4)}
  let S=V.og[kr[0]],fr=kr[1],ol=V.metre*PXM*z; if(!S?.im[0]){const q=kucukAl(OYUNCU[V.ad].kucuk);S={...q,dosya:[1],im:q.im||[]};fr=D.git>=0?fr>>1:17;ol*=V.seri.yuru.ay/q.ay}          // buyuk kareler inene dek kucuk serit
  kisiBas(g,S,fr,(w-HERO.en*z)/2+(mx-HERO.x0)*z,h-HERO.boy*z+(AYAK-HERO.y0)*z,ol) }

// ---------- karakter secme: dort ogrenci kendi karesinde yurur
const kucukAl=S=>{if(!S.yol){S.yol=1;GOM(S.dosya).then(im=>{S.im=[im]},()=>{S.yol=0})}return S};
const KSEC=[["erkek",true],["erkek",false],["kiz",true],["kiz",false]].filter(([k,c])=>OYUNCU[k+(c?"_canta":"")]), KSECO=i=>OYUNCU[KSEC[i][0]+(KSEC[i][1]?"_canta":"")].kucuk;
function kisiCizEkran(){ const L=$("#kisiL"); if(!L.children.length){L.innerHTML=KSEC.map(([k,c],i)=>`<button class="ks" data-kisi="${i}"><canvas></canvas><b>${k==="kiz"?"Kız":"Erkek"}</b><i>${c?"çantalı":"çantasız"}</i></button>`).join("")}
  const sk=D.kisi||"erkek"; [...L.children].forEach((e,i)=>{ const S=KSECO(i),sec=KSEC[i][0]===sk&&KSEC[i][1]===D.canta; kucukAl(S); if(String(sec)!==e.getAttribute("aria-pressed")){e.classList.toggle("sec",sec);e.setAttribute("aria-pressed",sec)}
    const t=e.firstChild,w=t.clientWidth,h=t.clientHeight,q=Math.min(3,(devicePixelRatio||1)*MK); if(!w)return; if(t.width!==Math.round(w*q)||t.height!==Math.round(h*q)){t.width=Math.round(w*q);t.height=Math.round(h*q)} const g=t.getContext("2d"); g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h); if(S.im)kisiBas(g,{...S,dosya:[1]},sec&&!AZ?Math.floor(D.T*30*TEMPO)%S.n:0,w/2,h-8,(h-14)/S.ay) }) }
function kisiSec(i){ const[k,c]=KSEC[i]; ses("tik"); D.kisi=k;D.canta=c; const V=oyuncu(KISI_AD()); kaydet(); D.kisiDeg=1; if(D.v!==V){D.v=V;N.v=null;D.hz=-1;arkaNo++} }          // resimler ekrandan cikinca iner: denenen her ogrenci inmesin

// ---------- cizim ve arayuz
function ciz(){ if(SAHNEDE.has(D.faz)){ x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height); const ol=c.height/VH; x.setTransform(ol,0,0,ol,c.width/2-540*ol,-Y0*ol); const f=D.faz,t=D.t;
    if(f==="kes"||f==="yakin")kesCiz(); else if(f==="plan")planCiz(SAHNELER[D.s],t); else {const o=hareket();yBas(D,o.k,.5);sahneCiz(D.s,o,GENIS&&f==="panel"?ara(kamera(DURX),KX,yum(t/.7)):undefined)} }          // genis ekranda bilgi saga gelince sahne kelimeyi acikta birakir
  arayuz() }
const EKRAN={yolEkran:"yol",sozluk:"sozluk",hatirla:"hatirla",kisi:"kisi",mektup:"mektup"}; let panSon="",fazSon="",kesSon="";
function gizle(s,v){const e=$(s);if(e.hidden!==v)e.hidden=v} function yaz(s,m){const e=$(s);if(e.textContent!==m)e.textContent=m}
function arayuz(){ const s=SAHNELER[D.s],f=D.faz,t=D.t,sah=SAHNEDE.has(f);
  if(fazSon!==f){ fazSon=f; for(const k in EKRAN)$("#"+k).hidden=EKRAN[k]!==f; $("#alt").hidden=sah||f==="mektup"||f==="kisi"&&!HEPSI()&&D.tur===1; $("#geri").hidden=$("#sesS").hidden=!sah; document.querySelectorAll("#alt button").forEach(e=>{const a=e.dataset.ekran===f;e.classList.toggle("a",a);if(a)e.setAttribute("aria-current","page");else e.removeAttribute("aria-current")}); if(f==="kisi")yaz("#kisiD",HEPSI()||D.tur>1?"Tamam":"Yola çık") }
  if(f==="yol")yolCiz(); if(f==="kisi")kisiCizEkran();
  const ko=f==="yol"&&D.kap>=0?kis((t-D.kap)/.28):sah?kis(1-(D.T-D.girT)/.35):0; gizle("#kapanis",ko<=0); if(ko>0)$("#kapanis").style.opacity=ko;
  const ks=f==="kes"; gizle("#kesAlt",!ks); gizle("#sol",!ks||!!D.yur||!SOLDA()); gizle("#sag",!ks||!!D.yur||!SAGDA());
  if(ks){ const b=BULUNAN(D.s),h=HER(D.s),g=GEREK(D.s),sn=D.s<SON(),tam=HEPSI()===TOPLAM(),ilk=D.ilk!=null&&D.T-D.ilk<7,ta=D.tam!=null&&D.T-D.tam<4.5,k_=[D.s,b,ilk,ta,D.tur,D.ana,tam].join("|"); if(kesSon!==k_){ kesSon=k_; $("#kesNok").innerHTML=Array.from({length:h},(_,i)=>`<i class="${i<b?"d":""}"></i>`).join(""); yaz("#kesSay",b===h?"Hepsi bulundu":b<g?`${g-b} kelime daha bul`:`${b} / ${h} kelime`); gizle("#ipucu",b===h); gizle("#sira",b<g); yaz("#sira",tam||!sn&&D.ana>SON()?"Mektubu oku":sn?SAHNELER[D.s+1].git:"Yerlere dön");
      const m=ta?(tam?`${TOPLAM()} kelimenin hepsini buldun!`:basBuyuk(s.icin)+"ki bütün kelimeler sende."):ilk?"Gez ve eşyalara dokun. Eski kelimeler onların üstünde yazılı.":""; gizle("#kesYazi",!m); if(m)yaz("#kesYazi",m) } }
  if(!sah){gizle("#balon",true);gizle("#panel",true);return}
  const e=f==="yakin"?D.sec:null,w=KEL.get(e?e.k:s.kelime),an=w.k+"|"+D.tur+f; if((f==="panel"||f==="yakin")&&panSon!==an){ panSon=an; $("#pKelime").dataset.k=w.k; $("#panel").hidden=false; $("#panel").style.transform="translate(200%,0)"; tebesirCiz($("#panel")); yaz("#pBugun",w.bugun); $("#m0").innerHTML=w.anlam; $("#m1").innerHTML=w.cumle; $("#m2").innerHTML=w.kul; yaz("#devam",f==="yakin"?"Aramaya devam et":"Başka kelimeleri ara"); $("#bilgi").scrollTop=0; c.setAttribute("aria-label",s.yer+" sahnesi") }
  const iki=f==="merak"&&t>=1.2?1:0,bn=D.s+"|"+D.tur+"|"+iki; if(f==="merak"&&D.bNo!==bn){D.bNo=bn;$("#balonYazi").innerHTML=(iki?`<b class="bk">${s.kelime}</b>`:"")+s.balon[iki];const Z=s.sez.map((q,i)=>`<button data-sez="${i}">${q}</button>`);if(Math.random()<.5)Z.reverse();$("#sez").innerHTML=iki?Z.join(""):""}
  const B=$("#balon"),bo=f==="merak"?(t<1.2?yay((t-.3)/.6):.86+.14*yay((t-1.2)/.6)):f==="panel"?1-yum(t/.18):0; gizle("#balon",bo<=0); if(bo>0){const bh=B.offsetHeight,by=(620-Y0)*OL;B.style.transform=`translate(${TG/2+(426-540)*OL-26}px,${by-1.18*bh}px) scale(${bo*Math.min(1,OL+.02,(by-16)/(1.2*bh))})`}
  if(f==="yakin"&&D.th?.c>=0&&t-D.th.t>1.1){D.th=null;D.acT=t} const th=f==="yakin"&&!!D.th; $("#panel").classList.toggle("th",th); const sn=!th&&(f==="panel"||f==="yakin"&&D.yeni)?D.sezS||"":""; if($("#tSon").textContent!==sn){yaz("#tSon",sn);$("#tSon").classList.toggle("y",sn.startsWith("Olmadı"))}
  const A=$("#panel"),po=f==="panel"?yay(t/.8)*.10+yum(t/.42)*.90:f==="yakin"?(D.kapa!=null?1-yum((t-D.kapa)/.3):yum((t-.35)/.4)):0; gizle("#panel",po<=0); if(po>0)A.style.transform=GENIS?`translateX(${(1-po)*105}%)`:`translateY(${(1-po)*105}%)` }

// ---------- boyut, girdi, dongu
function boyut(){ let w=innerWidth,h=innerHeight; if(w/h>2.17)w=Math.round(h*2.17); const r=w/h, E=$("#ekran"); E.style.width=w+"px";E.style.height=h+"px";       // dar: telefon. genis: bilgisayar, yan cevrilmis telefon; oda bastan sona gorunur, bilgi saga gelir
  GENIS=r>1; VH=r<=1?1920:Math.min(1920,2500/r); if(VH<1300)VH=Math.min(1300,2780/r); VW=VH*r; Y0=Math.min(45,(1920-VH)*.12); KX=Math.min(2.6,(1410-VW/2)/PXM); D.kx=kis(D.kx,-KX,KX);
  TG=r<=9/16?1080:VW; OL=TG/VW; H=TG/r; const px=w/TG; DPR=Math.min(2.5,devicePixelRatio||1,Math.max(1,1.25*VH/h)); c.width=Math.round(w*DPR);c.height=Math.round(h*DPR);
  const T=$("#tasarim");T.style.width=TG+"px";T.style.height=H+"px";T.style.transform=`scale(${px})`;
  MK=r<=9/16?w/390:GENIS?kis(h/768,.75,1.6):Math.min(w/390,1.45); MG=w/MK; M=h/MK; const B=$("#mobil");B.style.width=MG+"px";B.style.height=M+"px";B.style.transform=`scale(${MK})`; document.body.classList.toggle("genis",GENIS); document.body.classList.toggle("dar2",GENIS&&MG<1150); document.body.classList.toggle("orta",!GENIS&&MG>450); document.body.classList.toggle("kisa",M<600); document.body.classList.toggle("basik",!GENIS&&M<740); if(D.hazir)for(const s of SAHNELER)if(s.hzr)planYukle(s).catch(()=>{}) }
addEventListener("resize",boyut);
const soyle=m=>{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(m);u.lang="tr-TR";u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u)};
document.addEventListener("click",e=>{ if(performance.now()-(D.degis??-999)<300&&!e.target.closest("#alt"))return; const q=a=>e.target.closest(a); let k; if(!D.hazir){if(D.acilmadi&&q("#gitD"))location.reload();return} if(SES.acik&&SES.x&&SES.x.state!=="running")SES.x.resume().catch(()=>{});
  if(q("[data-ses]"))sesDegis();
  else if(k=q("[data-sez]")){if(D.faz==="merak"&&D.t>1.3)cevap(+k.dataset.sez===0)}
  else if(k=q("[data-mk]"))mektupDokun(+k.dataset.mk); else if(q("[data-yenitur]"))yeniTur();
  else if(q("[data-oku]")){const w=KEL.get(D.faz==="yakin"?D.sec.k:SAHNELER[D.s].kelime);soyle(kucult(w.k)+". "+w.anlam)}
  else if(k=q("[data-dinle]"))soyle(kucult(k.dataset.dinle)); else if(k=q("[data-kart]")){ses("tik",.6);kartAc(k)} else if(k=q("[data-sek]")){SEK=k.dataset.sek;ses("tik",.6);sozlukCiz();$("#szL").scrollTop=0}
  else if(k=q("[data-tah]"))tahminSec(+k.dataset.tah); else if(k=q("[data-sik]"))sikSec(+k.dataset.sik); else if(k=q("[data-h]")){if(k.dataset.h==="yeni")hatirlaBasla();else{D.degis=performance.now();D.q.i++;D.q.c=-1;ses(D.q.i>=D.q.L.length?"bravo":"tik");hatirlaCiz()}}
  else if(k=q("[data-kisi]"))kisiSec(+k.dataset.kisi); else if(q("#kisiD")){if(!D.kisi){D.kisi="erkek";kaydet()}ses("tik");D.kisiDeg=1;git("yol")} else if(q("#mkSer")){ses("tik");sesBaslat();git("mektup")} else if(q("#geri")){ses("tik");git("yol")}
  else if(k=q("[data-gonder]"))gonder(k); else if(k=q("[data-ekran]")){if(k.dataset.ekran!==D.faz)ekranAc(k.dataset.ekran)}
  else if(q("#gitD")){if(D.git<0)yereGit(D.dur)} else if(k=q("[data-durak]"))durakSec(+k.dataset.durak); else if(q("#devam"))devam(); else if(q("#ipucu"))ipucu(); else if(q("#sol,#sag")){D.dokT=D.T;sesBaslat();yuruHedef(D.bx+(q("#sag")?1.7:-1.7))}
  else if(q("#sira")){ses("tik");if(HEPSI()<TOPLAM()&&D.s<SON()){const i=D.s+1;git("yol");D.dur=i;yereGit(i)}else git(D.ana>SON()?"mektup":"yol")}
  else if(D.gor.plan&&D.faz==="gir"&&D.t>.5)git("plan"); else if(D.gor.plan&&D.faz==="plan"&&D.t>.4)git("merak") });          // ikinci yerden sonra beklemek istemeyen dokunup gecer
{ let b=null; const E=$("#ekran"),ol=()=>TG/E.getBoundingClientRect().width; E.addEventListener("pointerdown",e=>{if(D.faz==="kes"&&!e.target.closest("button"))b={x:e.clientX,y:e.clientY,k:D.kx,s:0}}); E.addEventListener("pointermove",e=>{if(!b||D.faz!=="kes")return;const u=e.clientX-b.x;if(b.s||Math.abs(u)>9){b.s=1;D.dokT=D.T;D.kx=kis(b.k-u*ol()/OL/PXM,-KX,KX);D.bak=1e9}});
  E.addEventListener("pointerup",e=>{if(b&&!b.s&&D.faz==="kes"&&!e.target.closest("button")){const r=E.getBoundingClientRect();kesDokun((e.clientX-r.left)*ol(),(e.clientY-r.top)*ol())}b=null}); E.addEventListener("pointercancel",()=>b=null) }
addEventListener("keydown",e=>{ if(e.target.matches?.("input"))return; const y=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;          // bilgisayarda ok tuslariyla da yurunur
  if(y&&D.faz==="kes"){e.preventDefault();sesBaslat();D.dokT=D.T;if(D.hx==null||(D.hx-D.bx)*y<.7)yuruHedef(D.bx+1.4*y)} else if((e.key==="Enter"||e.key===" ")&&D.faz==="kes"&&!e.target.closest?.("button")){e.preventDefault();const s=SAHNELER[D.s],y=[...s.ek].sort((a,b)=>Math.abs(a.x-D.bx)-Math.abs(b.x-D.bx))[0];sesBaslat();D.dokT=D.T;D.sec=y;D.hx=kis(y.x+(D.bx<y.x?-.6:.6),-YSINIR,YSINIR);D.bak=0}          // Enter: en yakin esyaya bak
  else if(e.key==="Escape"){if(D.faz==="yakin"||D.faz==="panel")devam();else if(D.faz!=="yol"&&(D.faz!=="kisi"&&D.faz!=="mektup"||D.kisi))git("yol")} });
$("#ara").addEventListener("input",sozlukCiz);
addEventListener("popstate",()=>{if(D.faz!=="yol"){D.geri=1;git("yol");D.geri=0}});          // telefonun geri tusu once yer secme ekranina doner
window.HAZIR=(async()=>{ const k=kayitOku(); Object.assign(D,{tur:k.tur,toh:k.toh,ana:k.ana,bul:new Set(k.bul),eski:new Set(k.eski),ogr:k.ogr,kisi:k.kisi,canta:k.canta,gor:k.gor}); turKur(D.tur,D.toh); D.v=oyuncu(KISI_AD()); ACIK_HESAP(); D.dur=kis(D.acik,0,SON()); boyut();
  try{await yukle()}catch(e){D.acilmadi=1;yaz("#gitD","Açılmadı. Yeniden dene");throw e}
  sesGoster(); D.gelen=BULUNANLAR().length>2?GELEN().length:0; if(!HEPSI()&&D.gor.gordu!==D.tur){D.gor.gordu=D.tur;kaydet();git("mektup")} else if(!D.kisi)git("kisi"); D.hazir=1; arayuz();
  let son=performance.now(); const d=n=>{requestAnimationFrame(d);const g=n-son;if(g<10.5)return;son=n;try{adim(Math.min(.067,g/1000));ciz()}catch(e){if(!D.hata)console.error(e);D.hata=(D.hata||0)+1;D.hataM=String(e?.stack||e)}}; requestAnimationFrame(d); return true })();
