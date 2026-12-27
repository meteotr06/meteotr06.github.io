import * as T from '../lib/three.module.min.js';
import { IS } from '../veri/is.js';
export const GUNES = new T.Vector3(-.70, .50, .45).normalize();
export const ortak = { gur: { value: null }, zaman: { value: 0 }, ruzgar: { value: 1 } };
const ucyuz = `
vec3 ucY(sampler2D t, vec3 p, vec3 n){ vec3 w=pow(abs(n),vec3(4.)); w/=(w.x+w.y+w.z); return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z; }`;
export function koseMalzeme(tur = 'makine', o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: o.cevre ?? 1, side: o.cift ? T.DoubleSide : T.FrontSide });
  m.defines = { ...m.defines, ['TUR_' + tur.toUpperCase()]: 1 }; m.customProgramCacheKey = () => 'kose' + tur;
  const u = m.userData.u = { gur: ortak.gur, zaman: ortak.zaman, ruzgar: ortak.ruzgar, camur: { value: o.camur ?? .8 }, yapis: { value: o.yapis ?? 0 }, yerY: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mal; varying vec4 vMal; varying vec3 vO; varying vec3 vNo; varying vec3 vD; uniform float zaman; uniform float ruzgar;')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb*=vColor.rgb; vMal=mal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vO=position; vNo=normal;
      #ifdef TUR_SALLAN
      { vec3 q=(modelMatrix*vec4(position,1.)).xyz; float a=mal.w*ruzgar; transformed.x+=a*.16*(sin(zaman*1.3+q.x*.7+q.z*.9)+.5*sin(zaman*3.1+q.y*2.+q.z*2.3)); transformed.z+=a*.12*sin(zaman*1.7+q.z*.8+q.y*1.7); }
      #endif
      vec4 dD=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      dD=instanceMatrix*dD; vO+=instanceMatrix[3].xyz;
      #endif
      vD=(modelMatrix*dD).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMal; varying vec3 vO; varying vec3 vNo; varying vec3 vD; uniform sampler2D gur; uniform float camur; uniform float yapis; uniform float yerY; vec3 yansi=vec3(0.);' + ucyuz)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 nn=normalize(vNo); vec3 g1=ucY(gur,vO*.42,nn), g2=ucY(gur,vO*1.9+.37,nn); g2=mix(vec3(.5,.5,0.),g2,smoothstep(.5,2.6,length(vViewPosition))); float kir=vMal.z; float pz=vMal.y, mt=vMal.x;
      #ifdef TUR_SEHIR
      if(vMal.y<.051){ // pencere: köşe rengi = (sağa, yukarı, tohum). Oda karanlık; önünde tül, güneşlik ya da hiçbiri; camda gök ve karşı çatılar
        vec2 w=vColor.xy; float sk=floor(sqrt(max(vColor.z,0.))*255.+.5), sd=sk/255., a1=fract(sk*.3819), a2=fract(sk*.7313+.1), a3=fract(sk*.1731+.3), a4=fract(sk*.5497+.6); float kv=texture2D(gur,vec2(w.x*.35+sd*3.,w.y*.05+sd)).r;
        vec3 c=vec3(.030,.033,.036)*(1.+.9*smoothstep(.55,1.,w.y)); float kat=.5+.5*sin(w.x*(46.+30.*a2)+kv*9.); float ac=a1<.30?1.:a1<.62?step(w.x,.16+.30*a2+.02*kat)+step(1.-w.x,.10+.26*a3+.02*kat):0.; vec3 tul=mix(vec3(.50,.48,.43),vec3(.42,.36,.27),step(.72,a4))*(.62+.38*kat)*(.82+.18*w.y); c=mix(c,tul,min(ac,1.)*(.80-.25*step(a4,.4)));
        if(a3>.80){ float in1=.30+.5*a2; float ki=smoothstep(1.-in1-.004,1.-in1+.004,w.y); c=mix(c,mix(vec3(.42,.38,.30),vec3(.23,.27,.30),step(.5,a4))*(.86+.14*kv),ki); }
        c*=.55+.45*smoothstep(0.,.10,w.x)*smoothstep(0.,.07,1.-w.y); // kasanın gölgesi
        vec3 eg=normalize(nn+vec3((a2-.5)*.09,(a4-.5)*.10+(kv-.5)*.012,(a3-.5)*.09)), bk=normalize(vD-cameraPosition), rr=reflect(bk,normalize(mat3(1.)*eg)); float ys=rr.y; float cati=.10+.10*step(.5,fract(atan(rr.z,rr.x)*3.7))+.05*step(.6,fract(atan(rr.z,rr.x)*8.3)); vec3 gk=mix(vec3(.92,.76,.56),vec3(.36,.49,.66),smoothstep(.05,.62,ys)); gk=mix(vec3(.17,.145,.115)*(.8+.4*step(.5,fract(ys*14.))*step(.45,fract(atan(rr.z,rr.x)*22.))),gk,smoothstep(cati-.01,cati+.01,ys));
        float fr=(.13+.10*a4+.70*pow(1.-clamp(dot(-bk,eg),0.,1.),4.))*(a2>.86?1.9:1.); yansi=gk*fr*(.80+.2*g1.r); diffuseColor.rgb=mix(c,vec3(.30,.27,.22),.06+.16*smoothstep(.10,.0,w.y)*g2.g); pz=.35; mt=0.; }
      else { float dik=1.-abs(nn.y); float iz=texture2D(gur,vec2((vO.x+vO.z)*.55,vO.y*.035)).r; float leke=smoothstep(.40,.95,iz)*dik; diffuseColor.rgb*=mix(1.,.72+.50*g1.r,kir); diffuseColor.rgb*=1.-.30*kir*leke;
        if(vMal.y>.90&&kir>.5){ float ya=smoothstep(.575,.590,texture2D(gur,vec2(vO.x+vO.z,vO.y)*.115+.31).r)*dik; diffuseColor.rgb*=1.-.13*ya*(.6+.8*g2.r); float ct=texture2D(gur,vec2(vO.x+vO.z,vO.y)*.21+.6).g; diffuseColor.rgb*=1.-.34*smoothstep(.010,.002,abs(ct-.5))*smoothstep(.50,.62,g1.g)*dik; // yama ve kılcal çatlak
          float ak1=texture2D(gur,vec2((vO.x+vO.z)*1.35,vO.y*.06+.2)).g; diffuseColor.rgb*=1.-.40*vMal.w*smoothstep(.42,.72,ak1)*dik*(.5+.5*vMal.w); } diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.25,.19),kir*.45*smoothstep(1.3,.0,vD.y+g1.r)); diffuseColor.rgb*=.93+.14*g2.g; pz=clamp(pz+.10*(g2.g-.5),.03,1.);
        if(vMal.y<.08){ diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.56,.62),.42)*(.80+.3*g1.r); mt=.72; pz=.09+.10*g1.g; } } // cam: göğü ve karşı yakayı hafif yansıtır
      #else
      { float toz=smoothstep(.15,.95,g1.r*.5+g2.r*.2+g2.g*.3); float ust=smoothstep(.35,.95,nn.y);
        float asin=vMal.w*smoothstep(.44,.62,g2.r*.55+g2.g*.45); vec3 metalR=mix(vec3(.34,.33,.32),vec3(.27,.17,.11),smoothstep(.4,.7,g1.g)); diffuseColor.rgb=mix(diffuseColor.rgb,metalR,asin*.85); mt=mix(mt,.75,asin*.7); pz=mix(pz,.45,asin*.6);
        float ciz=smoothstep(.35,.9,g2.b)*vMal.w*0.+smoothstep(.55,1.,texture2D(gur,vO.xy*.8+vO.z*.3).b)*.16*(1.-mt)*step(.12,pz)*mix(.15,1.,smoothstep(.42,.52,vMal.z)); diffuseColor.rgb+=ciz*.35;
        float al=(vD.y-yerY); float cm=camur*max(smoothstep(1.25,.05,al+ (g1.r-.5)*1.5),yapis*smoothstep(.45,.70,g1.r*.6+g1.b*.4))*smoothstep(.22,.62,g2.r*.45+g1.g*.55); float tz=kir*(.10+.30*ust)*(.50+.50*toz)+kir*.10+kir*.42*(1.-ust)*smoothstep(1.85,1.15,al+(g1.r-.5)*.55)*smoothstep(.30,.62,g2.r*.5+g1.g*.5); /* toz üstte ince bir örtü, yanda alt kenarda toplanır */ vec3 tozR=vec3(.43,.35,.26), cmR=vec3(.27,.205,.145)*(.75+.5*g2.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,tozR,clamp(tz,0.,.72)*(1.-mt*.55)); diffuseColor.rgb=mix(diffuseColor.rgb,cmR,cm); pz=mix(pz,.92,max(clamp(tz*1.2,0.,.8)*(1.-mt*.5),cm)); mt*=1.-max(cm,tz*.6); pz=clamp(pz+.14*(g2.g-.5),.05,1.);
        if(vMal.y<.08&&vMal.x<.05&&dot(vColor.rgb,vec3(1.))<.25){ diffuseColor.rgb=mix(vMal.z>.05?vec3(.16,.20,.23):vec3(.1),vec3(.44,.50,.56),.30+.35*smoothstep(1.7,2.7,vD.y))*(.8+.3*g1.r); mt=.66; pz=.10+.12*g1.g+.3*tz; } }
      #endif`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pz;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=yansi;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e=(g2.g+g1.g*.6)*(1.-mt)*smoothstep(.35,.95,pz); vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition); float hx=dFdx(e), hy=dFdy(e); vec3 r1=cross(dy,normal), r2=cross(normal,dx); float dt=dot(dx,r1); vec3 gr=sign(dt)*(hx*r1+hy*r2); normal=normalize(abs(dt)*normal-gr*.0045*smoothstep(26.,8.,length(vViewPosition))*smoothstep(3.,8.,length(vViewPosition))*smoothstep(.12,.55,abs(dot(normal,normalize(vViewPosition))))); }`);
  };
  return m;
}
export function zeminMalzeme(dR, dE, o = {}) {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: .9 }); m.customProgramCacheKey = () => 'zemin' + (o.kenar ? 'e' : '') + (o.kasa ? 'k' : '') + (o.perde ? 'p' : '');
  const Y = o.is || IS, C = Y.cukur, B = Y.boruPayi, u = m.userData.u = { dR: { value: dR }, dE: { value: dE }, gur: ortak.gur, cz: { value: new T.Vector4(C.x0, C.z0, B.x1, C.z1) }, bx: { value: C.x1 }, by: { value: Y.boru.x }, isr: { value: new T.Vector4(0, 0, 0, 0) } }; if (o.izler) { u.izT = { value: o.izler.doku }; u.izA = { value: o.izler.alan }; } if (o.sikR) { u.sR = { value: o.sikR }; u.sE = { value: o.sikE }; }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (o.perde ? 'attribute vec3 ak; varying vec3 vAk;' : '') + (o.kenar ? 'attribute vec4 kn; varying vec3 vKn;' : '') + 'attribute vec3 hal; varying vec3 vHal; varying vec3 vD; varying vec3 vNd; varying vec3 vYr;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.perde ? 'vAk=ak;' : '') + (o.kenar ? 'vKn=kn.xyz; transformed.y-=kn.z*.12;' : '') + 'vHal=hal; vYr=position; vD=(modelMatrix*vec4(transformed,1.)).xyz; \n#ifdef USE_INSTANCING\nvNd=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);\n#else\nvNd=normalize(mat3(modelMatrix)*normal);\n#endif\n');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vHal; varying vec3 vD; varying vec3 vNd; varying vec3 vYr; ${o.perde ? 'varying vec3 vAk;' : ''} ${o.kenar ? 'varying vec3 vKn;' : ''} uniform sampler2D dR,dE,gur; uniform vec4 cz; uniform float bx,by; ${o.izler ? 'uniform vec4 isr;' : ''} ${o.sikR ? 'uniform sampler2D sR, sE;' : ''} ${o.izler ? 'uniform sampler2D izT; uniform vec4 izA;' : ''} vec3 zN; float zY; float zN2=0.;
      float cizgi(float d,float w){ return smoothstep(w,w*.35,abs(d)); }`)
      .replace('#include <color_fragment>', `
        ${o.perde ? `float yir=texture2D(gur,vAk.xy*.8).g*.62+texture2D(gur,vAk.xy*1.7+.4).g*.38; if(yir<vAk.z) discard; // akan toprak bütün bir levha değildir: düştükçe yırtılır, öbeklere ayrılır` : ''}
      { vec3 n=normalize(vNd), yg=normalize(cross(dFdx(vD),dFdy(vD))), w=pow(abs(mix(n,yg*sign(dot(yg,n)+1e-5),smoothstep(.96,.75,abs(yg.y)))),vec3(5.)); // dik yüzde üçgenin kendi yönü: köşe ortalaması dokuyu aşağı doğru uzatıyordu
        vec2 gz=vD.xz+vD.y*vec2(.83,.67); w/=(w.x+w.y+w.z); vec3 p=${o.kasa ? 'vYr' : 'vD'}/1.7; float taze=vHal.x, gev=vHal.y;
        vec3 q=p*.37+vec3(.31,.17,.53);
        vec3 r1=texture2D(dR,p.zy).rgb*w.x+texture2D(dR,p.xz).rgb*w.y+texture2D(dR,p.xy).rgb*w.z, r2=texture2D(dR,q.zy).rgb*w.x+texture2D(dR,q.zx).rgb*w.y+texture2D(dR,q.xy).rgb*w.z;
        vec3 g=texture2D(gur,vD.xz*.055+.2).rgb; vec3 g3=texture2D(gur,gz*.31).rgb; vec3 yan=texture2D(gur,vec2((vD.x+vD.z)*.21,vD.y*.9)).rgb;
        vec3 ex=texture2D(dE,p.zy).rgb*2.-1., ey=texture2D(dE,p.xz).rgb*2.-1., ez=texture2D(dE,p.xy).rgb*2.-1.; float hh=(ey.z*w.y+ex.z*w.x+ez.z*w.z)*.5+.5;
        ${o.kenar ? `// Çukur kenarı: dudağa ve duvar dibine dökülen taze toprak düzensiz öbeklerle yayılır, geride kenara koşut çatlaklar açılır
        float kd=(1.-vKn.x)*.95, dn=texture2D(gur,vD.xz*.47+.13).r, di=texture2D(gur,vD.xz*1.9).g; float sac=smoothstep(.0,.16,vKn.x*1.18-.60-(dn-.5)*.95-(di-.5)*.30)*step(.02,vKn.x); float dip=smoothstep(0.,.25,vKn.y*1.1-.35-(dn-.5)*.8), uzk=smoothstep(3.2,10.5,distance(cameraPosition,vD)); sac*=1.-.38*uzk; /* uzaktan leke gibi durmasın */ gev=max(gev,max(sac*.90,dip*.85)); taze=max(taze,sac*(.42+.30*di));
        float ck=0.; { float y1=kd+(dn-.5)*.34+(di-.5)*.055, kp1=smoothstep(.46,.60,texture2D(gur,vD.xz*.33+.7).g+vKn.x*.10); float g1=.007+.012*di; ck=max(smoothstep(g1,g1*.25,abs(y1-.30))*kp1,smoothstep(g1*.8,g1*.2,abs(y1-.58))*smoothstep(.52,.64,texture2D(gur,vD.xz*.29+.2).r)); ck*=step(.04,vKn.x)*(1.-sac)*(1.-.92*uzk)*(.35+.65*smoothstep(.42,.60,texture2D(gur,vD.xz*.83+.45).r)); }` : ''}
        ${o.sikR ? `// Kazılmamış yer: sıkışmış ince toprak, kılcal çatlak, basılmış çakıl. İki ayrı ölçek ve yön, tekrar görünmez
        float ks=w.y*(1.-gev)*(1.-smoothstep(.22,.60,taze)); { vec2 s1=vD.xz/2.3, s2=mat2(.80,.60,-.60,.80)*vD.xz/3.7+.37; vec3 a1=texture2D(sR,s1).rgb, a2=texture2D(sR,s2).rgb, e1=texture2D(sE,s1).rgb*2.-1., e2=texture2D(sE,s2).rgb*2.-1.; float kr=smoothstep(.35,.65,texture2D(gur,vD.xz*.09+.4).r); vec3 a=mix(a1,a2,kr), e=mix(e1,vec3(mat2(.80,-.60,.60,.80)*vec2(e2.x,-e2.y)*vec2(1.,-1.),e2.z),kr); r1=mix(r1,a,ks); r2=mix(r2,a,ks); ey=mix(ey,e*vec3(3.,3.,1.),ks); hh=mix(hh,.82+.18*(e.z*.5+.5),ks); }` : ''}
        float sik=(1.-gev); float gu=mix(.30,1.10,clamp(max(gev,taze*.78),0.,1.))*(1.-.62*smoothstep(.15,.7,vHal.z)); // sıkışmış yüzey düz, gevşek ve taze topaklı
        zN=normalize(n+gu*(vec3(0.,-ex.y,ex.x)*w.x+vec3(ey.x,0.,-ey.y)*w.y+vec3(ez.x,-ez.y,0.)*w.z)); zY=1.;
        float lum=dot(mix(r1,r2,.35),vec3(.333))/.6; vec3 tint=mix(r1,r2,.3)/max(.05,dot(mix(r1,r2,.3),vec3(.333)));
        // Katmanlar: üstte tozlu dolgu, altında kızıl kil, dipte soluk taşlı kil
        float yk=vD.y+(yan.r-.5)*.22; vec3 dolgu=vec3(.335,.272,.200), kil=vec3(.330,.205,.120), tasli=vec3(.385,.300,.195);
        vec3 k=mix(dolgu,kil,smoothstep(-.30,-.46,yk)); k=mix(k,tasli,smoothstep(-.80,-1.0,yk)); ${o.kasa ? 'k=mix(kil,tasli,.35);' : ''}
        k=mix(k,mix(dolgu,kil,.55),gev*.65*step(-.3,yk)); k*=.90+.12*step(.5,fract(yk*7.+yan.g*.8))*(1.-w.y)*(1.-gev);
        vec3 kuru=mix(vec3(.392,.312,.226),vec3(.315,.252,.185),smoothstep(.3,.7,g3.r))*(.74+.52*g.r); float nem=taze*(.95-.18*g3.g);
        vec3 ren=mix(mix(kuru,k*1.25,.30+.35*gev),k*vec3(.66,.60,.55),smoothstep(.12,.75,nem)); { float der=smoothstep(-.08,-.38,vD.y); vec3 tpr=mix(kuru,k*vec3(.80,.74,.69),der), tasK=mix(vec3(.345,.300,.235),vec3(.285,.262,.228),smoothstep(.35,.65,g3.g))*(.80+.40*yan.g)*mix(1.,.82,der); float ort=clamp(.30+.62*smoothstep(.30,.92,n.y)+.60*smoothstep(.22,-.20,n.y)+(g3.r-.5)*1.1+(yan.g-.5)*.8,.18,.96); ren=mix(ren,mix(tasK,tpr,ort),smoothstep(.15,.7,vHal.z)); } /* taş yarı gömülüdür: dibine toprak yapışır, üstüne aynı toprağın tozu iner, kendi rengi yanlarda kalır */ float cukurluk=mix(1.,.55+.62*hh,.9*gu);
        diffuseColor.rgb=ren*mix(vec3(1.),tint,.6)*mix(1.,mix(.66,1.34,clamp(lum-.45,0.,1.)),.45+.55*gu)*cukurluk*(.94+.12*g3.g);
        ${o.kasa ? '' : `// Kireç çizgisi ve boru işareti: yalnız kazılmamış yüzeyde
        float yuz=smoothstep(-.10,-.02,vD.y+.04)*(1.-smoothstep(.25,.5,taze)); float kn=(g3.r-.5)*.05; vec2 a=vD.xz+vec2(kn,-kn); float ic=step(cz.x-.05,a.x)*step(a.x,cz.z+.05)*step(cz.y-.05,a.y)*step(a.y,cz.w+.05);
        float l=max(max(cizgi(a.x-cz.x,.055),cizgi(a.x-cz.z,.055)),max(cizgi(a.y-cz.y,.055),cizgi(a.y-cz.w,.055)))*ic; l*=smoothstep(.28,.55,g3.g+hh*.35);
        float kb=cizgi(a.x-by,.04)*step(.45,fract(a.y*1.6))*step(abs(a.y),2.4)*smoothstep(.3,.5,g3.g+hh*.3);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.85,.81),l*yuz*.92); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.23,.55),kb*yuz*.85);
        // Geliş izleri: paletin merdiven izi, kamyonun iki teker yolu, ezilmiş ve nemli yerler
        { float duz=yuz*(1.-gev)*w.y, e1=vD.z-.035*vD.x, e2=vD.z+.16*vD.x+1.1; float b1=smoothstep(.34,.27,abs(abs(e1)-1.19))*smoothstep(-1.0,-2.6,vD.x), b2=smoothstep(.34,.25,abs(abs(e2)-1.19))*smoothstep(-2.6,-4.6,vD.x)*.55; float pb=max(b1,b2)*smoothstep(.12,.45,g3.g*.6+g.g*.5); float ba=abs(fract(vD.x/.19)-.5); float cb=smoothstep(.30,.12,ba);
          float tz1=vD.z+5.85+sin(vD.x*.4)*.06, te=smoothstep(.29,.20,abs(abs(tz1)-.93))*smoothstep(3.6,1.6,vD.x); float ck=abs(fract((vD.x+abs(fract(tz1*3.4)-.5)*.5)/.16)-.5); float ct=smoothstep(.30,.10,ck);
          float is=smoothstep(.56,.70,texture2D(gur,vD.xz*.043+.61).r*.8+g3.r*.22+.16*te+.10*pb)*duz; zN=normalize(zN+vec3((fract(vD.x/.19)-.5)*1.1*pb*duz*cb,0.,0.)+vec3((ck-.25)*1.3*te*duz,0.,0.)); zN=normalize(mix(zN,n,.55*max(is,.5*max(pb,te)*duz)));
          diffuseColor.rgb*=1.-duz*(pb*(.12+.26*cb)+te*(.16+.18*ct)); diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.565,.53),is); zN2=is; }
        ${o.izler ? `// Oyuncunun bastığı palet izi: kaburga olukları, kenarda taşan toprak
        { vec2 iu=(vD.xz-izA.xy)*izA.zw; vec2 i0=texture2D(izT,iu).rg; float ik=i0.g*(1.-smoothstep(.36,.60,taze))*(1.-gev)*w.y; if(ik>.004){ float ia=texture2D(izT,iu+vec2(.02*izA.z,0.)).r-texture2D(izT,iu-vec2(.02*izA.z,0.)).r, ib=texture2D(izT,iu+vec2(0.,.02*izA.w)).r-texture2D(izT,iu-vec2(0.,.02*izA.w)).r;
          zN=normalize(mix(zN,n,.60*ik)); zN=normalize(zN+vec3(-ia,0.,-ib)*2.6*ik); float cuk=clamp((.50-i0.r)*2.6,-.5,1.); diffuseColor.rgb*=1.-ik*(.10+.42*cuk); diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.90,.86),ik); } }` : ''}
        ${o.izler ? `// Ustabaşının sprey işareti: elle çizilmiş halka ve ortasında kısa çarpı, kenarı tozlu, çukurluğa girmez
        if(isr.w>.002){ vec2 b=vD.xz-isr.xy; float r=length(b), q=atan(b.y,b.x), hr=isr.z*(1.+.07*sin(q+1.3)+.05*sin(q*2.+.4)), bs=(g3.g-.5)*.022; float hal=smoothstep(.034,.016,abs(r-hr+bs))*smoothstep(-.05,.10,abs(q+2.2)-.10), kr=max(smoothstep(.026,.012,abs(b.x-b.y*.86+bs)),smoothstep(.026,.012,abs(b.x+b.y*1.05-bs)))*step(r,isr.z*.42), pus=smoothstep(.13,.0,abs(r-hr))*.16*step(.52,g3.g+hh*.3); float by1=clamp(max(max(hal,kr)*smoothstep(.22,.55,hh+g3.g*.45),pus),0.,1.)*isr.w; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.235,.035),by1*.90); }` : ''}
        // Diş izi: makineye göre ışınsal oluklar
        float iz=taze*(1.-gev)*w.y; float s=sin(atan(vD.z,vD.x)*6.2831*6./.25); vec3 yn=normalize(vec3(-vD.z,0.,vD.x)); zN=normalize(zN+yn*s*.42*iz); diffuseColor.rgb*=1.-.20*iz*(.5+.5*s);`}
        ${o.perde ? 'diffuseColor.rgb*=mix(.50,1.,smoothstep(0.,.13,yir-vAk.z))*(.72+.56*yir)*(gl_FrontFacing?1.:.55); zN=normalize(zN+vec3(dFdx(yir),dFdy(yir),0.)*5.); if(!gl_FrontFacing) zN=-zN;' : ''}
        ${o.kenar ? `diffuseColor.rgb*=1.-.66*ck; diffuseColor.rgb*=1.-.22*dip*(1.-di); zN=normalize(mix(zN,n,.5*ck));` : ''}
        zY=mix(.97,.70,smoothstep(.3,.9,nem)*(1.-gev*.5)); zY=mix(zY,.62,zN2); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=zY;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(zN,0.)).xyz);');
  };
  return m;
}
