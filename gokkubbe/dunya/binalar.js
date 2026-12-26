/* OSM binalari: 1 km karolar, yakina gelince kurulur. (c) OpenStreetMap contributors (ODbL).
   Gercek bina verisi olmayan semtlerde binalar URETILIR: nerede ve ne sik oldugu uydu goruntusunden (veri/sehir.png: gercek verisi olan alanda ogrenilmis ortu tahmini), yeri ve boyu gercek verinin dagilimina gore rastgele. */
import * as THREE from "three"; import { SEH_BINA } from "./sehirisik.js";
export function binaKur(tampon, { UN, ORTAK, zemin, menzil, sehir, engel, suda }) {
  const dv = new DataView(tampon), say = dv.getUint32(4, true), karo = []; let o = 8; const gov = 8 + say * 12;
  for (let i = 0; i < say; i++) { karo.push({ kx: dv.getInt16(o, true), kz: dv.getInt16(o + 2, true), n: dv.getUint32(o + 4, true), yer: gov + dv.getUint32(o + 8, true), mesh: null, kutu: null }); o += 12; }
  for (const k of karo) k.dv = dv;
  /* sehir: { v, n, renk(x, z) }: 40 m hucrede ortu 0..255 = 0..%60 */
  const ortu = (x, z) => { const i = Math.floor((x + 30720) / 40), j = Math.floor((z + 30720) / 40); return i < 0 || j < 0 || i >= sehir.n || j >= sehir.n ? 0 : sehir.v[j * sehir.n + i] / 425; };
  if (sehir) { const say2 = new Map(karo.map((k) => [k.kx + "," + k.kz, k])); for (let kz = -30; kz < 30; kz++) for (let kx = -30; kx < 30; kx++) { let t = 0; for (let z = 20; z < 1000; z += 40) for (let x = 20; x < 1000; x += 40) t += ortu(kx * 1000 + x, kz * 1000 + z); if (t < .6) continue; const k = say2.get(kx + "," + kz); if (k) k.uret = true; else karo.push({ kx, kz, n: 0, yer: 0, dv, uret: true, mesh: null, kutu: null }); } }
  const hs = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483647 - 61); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  /* karonun uretilen binalari, bina.bin ile ayni kayit biciminde. 250 m'lik adalar; her adada sokak yonune dizili iki sira ev + sokak */
  function* uret(k) {
    const V = [], cx = k.kx * 1000 + 500, cz = k.kz * 1000 + 500;
    /* gercek binasi da olan karo: uretilen ev gercek binanin ustune gelmesin (10 m'lik dolu haritasi) */
    const DO = k.n ? new Uint8Array(10404) : null; if (DO) { let p = k.yer; for (let b = 0; b < k.n; b++) { const n = k.dv.getUint8(p); p += 8; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++, p += 4) { const x = k.dv.getInt16(p, true) / 10, z = k.dv.getInt16(p + 2, true) / 10; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } for (let j = Math.max(0, Math.floor((z0 + 508) / 10)); j <= Math.min(101, Math.floor((z1 + 512) / 10)); j++) for (let i = Math.max(0, Math.floor((x0 + 508) / 10)); i <= Math.min(101, Math.floor((x1 + 512) / 10)); i++) DO[j * 102 + i] = 1; } yield; }
    for (let bj = 0; bj < 4; bj++) for (let bi = 0; bi < 4; bi++) {
      const I = k.kx * 4 + bi, J = k.kz * 4 + bj, mx = I * 250 + 125, mz = J * 250 + 125, a = hs(I >> 1, J >> 1, 1) * Math.PI / 2 + (hs(I, J, 2) - .5) * .3, c = Math.cos(a), s = Math.sin(a);
      for (let r = 0; r < 20; r++) { if (r % 5 === 4) yield; for (let q = 0; q < 22; q++) {
        const id = r * 22 + q, h = (n) => hs(I * 512 + id, J, 10 + n), v = -185 + (r >> 1) * 39 + (r & 1) * 15 + (h(0) - .5) * 2, y = -185 + q * 17 + (h(1) - .5) * 3, dx = y * c - v * s, dz = y * s + v * c; if (Math.abs(dx) > 119 || Math.abs(dz) > 119) continue;
        const x = mx + dx, z = mz + dz, o = ortu(x, z); if (q % 6 === 5 || h(2) > o / .47 || (suda && suda(x, z))) continue;   /* her 6 evde bir ara sokak; ayni duzeni zemin boyasi da cizer (ZEMIN: sokak) */
        const kule = o < .3 && h(3) > .985, kat = kule ? 9 + Math.floor(h(4) * 8) : o < .12 ? 1 + Math.floor(h(4) * 3) : 2 + Math.floor(Math.pow(h(4), 1.15) * 5), en = kule ? 10 : 5.2 + h(5) * (o > .3 ? 3.2 : 2.2), de = kule ? 9 : 4.8 + h(6) * 2.4, R = sehir.renk(x, z), kir = h(7) < (R[0] > R[2] * 1.2 ? .68 : .3) && !kule, t = .75 + h(8) * .5, K = kir ? [176, 116, 90] : [172, 168, 160];
        if (DO) { let d = 0; for (let j = -1; j < 2 && !d; j++) for (let i = -1; i < 2; i++) { const X = Math.floor((x - cx + i * en * c - j * de * s + 510) / 10), Z = Math.floor((z - cz + i * en * s + j * de * c + 510) / 10); if (X >= 0 && Z >= 0 && X < 102 && Z < 102 && DO[Z * 102 + X]) { d = 1; break; } } if (d) continue; }
        const boyu = Math.min(kat * 3.1 + 1.2 + h(9), engel ? engel(x, z) - zemin(x, z) - 3.4 : 999); if (boyu < 3) continue;   /* pistin inis yolunda gercekteki gibi yuksek bina olmaz */
        V.push([R.map((e, i) => Math.max(0, Math.min(255, (e * .5 + K[i] * .5) * t))), Math.round(boyu * 10), kir ? 1 : 0, Math.floor(h(10) * 256), [[-en, -de], [en, -de], [en, de], [-en, de]].map(([p, w]) => [x - cx + p * c - w * s, z - cz + p * s + w * c])]);
      } }
    }
    const d = new DataView(new ArrayBuffer(V.length * 24)); let p = 0; for (const [R, h, f, t, N] of V) { d.setUint8(p, 4); for (let i = 0; i < 3; i++) d.setUint8(p + 1 + i, R[i]); d.setUint16(p + 4, h, true); d.setUint8(p + 6, f); d.setUint8(p + 7, t); p += 8; for (const [x, z] of N) { d.setInt16(p, Math.round(x * 10), true); d.setInt16(p + 2, Math.round(z * 10), true); p += 4; } }
    return { d, n: V.length };
  }
  const harita = new Map(karo.map((k) => [k.kx + "," + k.kz, k])), cev = new Map(); /* cev: o karoda olabilecek binalarin karolari (kendisi + taşan komsular; en cok tasan 491 m) */ for (const k of karo) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const n = k.kx + a + "," + (k.kz + b), L = cev.get(n); if (!L) cev.set(n, [k]); else if (a || b) L.push(k); else L.unshift(k); }
  const grup = new THREE.Group(), U2 = { menzil: { value: menzil }, catiM: { value: 1e9 } };
  const mal = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...UN, ...U2 },
    /* duv: x = tur * 4096 + 1 + duvar boyunca pencere sirasi, y = kat. Pencere yeri duvarin kendi olcusunden gelir: dunya koordinatindan hesaplaninca (20 km) yuvarlama hatasi duvari karincalandiriyordu */
    vertexShader: `attribute vec4 renk; attribute float taban; attribute vec2 duv; varying vec3 vP, vL; varying vec4 vR; varying vec2 vD; varying float vT; uniform vec3 kamP; uniform float menzil;
      void main(){ vec4 p=modelMatrix*vec4(position,1.); float d=length(p.xz-kamP.xz), g=1.-smoothstep(menzil*.78,menzil,d); p.y=mix(taban-1.,p.y,g); vP=p.xyz; vL=vec3(position.x,p.y,position.z); vR=renk; vD=duv; vT=taban; p.y-=d*d/12742000.; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: ORTAK + SEH_BINA + `varying vec3 vP, vL; varying vec4 vR; varying vec2 vD; varying float vT; uniform sampler2D gurultu; uniform float catiM; uniform sampler2D binaG; uniform float binaGM;
      float dik(vec2 f, vec2 w, float x0, float x1, float y0, float y1){ return smoothstep(x0-w.x,x0+w.x,f.x)*(1.-smoothstep(x1-w.x,x1+w.x,f.x))*smoothstep(y0-w.y,y0+w.y,f.y)*(1.-smoothstep(y1-w.y,y1+w.y,f.y)); }
      void main(){ vec3 e=vP-kamP; float L=length(e); vec3 V=e/L, n=normalize(cross(dFdx(vL),dFdy(vL))); if(dot(n,V)>0.) n=-n; vec3 c; float t=floor(vR.a*255.+.5)/255., h=vP.y-vT, tur=floor(vD.x/4096.);
        vec3 uydu=yerRenk(pow(vR.rgb,vec3(2.2))); uydu.b=min(uydu.b,uydu.g*1.02); uydu.r=min(uydu.r,max(uydu.g*2.2,uydu.g)); uydu=mix(uydu,vec3(dot(uydu,vec3(.33)))*vec3(.98,1.07,.98),step(uydu.g,min(uydu.r,uydu.b))*.9);   /* uydu renginde mora kacan cati griye cekilir */ float g=texture2D(gurultu,vP.xz/19.).g;
        bool kule=tur>3.5; if(kule&&n.y>.28) tur=0.; if(n.y>.28){ c=uydu*1.5*(.8+.4*g); if(n.y<.985&&tur<.5) c=mix(c,vec3(.40,.17,.10)*(.7+.6*g),.55); if(tur>.5&&tur<1.5) c=mix(c,vec3(.42,.43,.43),.45); else if(n.y>=.985) c=mix(c,vec3(mix(.40,.60,fract(t*31.7)))*(.85+.3*g),tur>1.5?.6:.4);   /* duz cati: beton, sap, cakil */ if(n.y>=.985&&tur<.5){ float kz=smoothstep(1.24,1.55,uydu.r/max(uydu.g,.01)); c=mix(c,vec3(.33,.155,.095)*(.62+.75*g)*(.8+.4*fract(t*57.3)),kz*.78); }
           /* UZAK CATI ESYASI: depo, gunes enerjisi, merdiven kulesi 3 m'lik gozlere boyanir, golgesiyle. Yakinda yerini gercek bicimler alir (cati.js) */
           if(n.y>=.985&&tur<.5&&L>catiM*.8&&L<3400.){ vec2 z3=vL.xz*.34+fract(t*vec2(13.,29.)), hc=floor(z3), w3=fwidth(z3)*.8+.004; float r1=fract(sin(dot(hc,vec2(12.9898,78.233))+t*17.)*43758.5453), r2=fract(r1*91.7);
             if(r1>.66){ vec2 sk=clamp(-gunYon.xz/gunYon.y*.40,vec2(-.34),vec2(.34)), oo=fract(z3)-.5+sk*.5, by=vec2(.15+.10*r2,.20-.07*r2); vec2 e1=smoothstep(by+w3,by-w3,abs(oo)), e2=smoothstep(by+abs(sk)*.5+w3,by+abs(sk)*.5-w3,abs(oo-sk*.5)); float yo=smoothstep(catiM*.8,catiM,L)*(1.-smoothstep(2300.,3400.,L))*(1.-smoothstep(.35,.9,max(w3.x,w3.y)));
               c=mix(c,c*.46,e2.x*e2.y*yo); c=mix(c,r2<.34?vec3(.07,.085,.11):r2<.8?vec3(.62,.62,.60):vec3(.50,.45,.38),e1.x*e1.y*yo); } }
           c*=.9+.2*fract(t*57.); }
        else {
          vec2 q=vec2(vD.x-tur*4096.-1.,vD.y), f=fract(q), w=fwidth(q)*.75+.0015; float ayri=tur<.5?step(2047.5,q.x):0.; if(ayri>.5) t=fract(t*.37+fract(sin(floor(q.x*.25)*127.1+t*311.7)*43758.5453)); float net=(1.-smoothstep(.22,.62,max(w.x,w.y)))*step(0.,q.y), ay=dot(uydu,vec3(.33)); vec3 cam=mix(vec3(.045,.06,.075), gokAl(reflect(V,n),5.)*.35, .5); float u=fract(sin(dot(floor(q),vec2(12.9,78.2))+t*40.)*43758.5);
          if(tur<.5){
            /* KONUT: Istanbul sivalari (krem, kirik beyaz, acik sari, somon, gri bej, az tugla ve acik mavi) */
            float s=fract(t*7.3), k=fract(t*13.7); vec3 a=mix(vec3(.55,.49,.40),vec3(.66,.63,.57),s); if(k>.80) a=mix(vec3(.62,.50,.30),vec3(.66,.57,.38),s); else if(k>.68) a=mix(vec3(.60,.41,.33),vec3(.62,.47,.40),s); else if(k>.60) a=vec3(.44,.45,.45); else if(k>.55) a=vec3(.44,.25,.18); else if(k>.51) a=vec3(.43,.51,.54); a=mix(a,vec3(ay)*1.5,.18)*(.93+.1*g);
            float tip=fract(t*61.7), balkon=step(.45,tip)*step(.5,fract(floor(q.x)*.5+.25*step(.7,tip))); vec4 r=tip>.8?vec4(.12,.88,.30,.80):vec4(.25,.75,.28,.80); float cer=dik(f,w,r.x-.05,r.y+.05,r.z-.05,r.w+.04), pen=dik(f,w,r.x,r.y,r.z,r.w)*(1.-(1.-smoothstep(.012,.02+w.x,abs(f.x-.5)))*.8);
            vec3 pc=mix(cam*(.8+.4*u),vec3(.42,.39,.34),step(.8,fract(u*7.7))*.55), d=a*.9; d*=1.-.16*(1.-smoothstep(.03,.05+w.y,f.y)); d=mix(d,vec3(.72,.71,.68),cer*.75); d=mix(d,pc,pen);
            if(balkon>.5){ float b=dik(f,w,.06,.94,.04,.36), go=dik(f,w,.06,.94,.36,.94); d=mix(d,d*.62,go); d=mix(d,mix(a*1.04,vec3(.30,.31,.32),step(.86,tip)),b); }
            if(q.y<1.&&q.y>0.&&fract(t*19.3)>.45){ float dk=dik(f,w,.08,.92,.06,.80); d=mix(a*.8,mix(vec3(.07,.08,.09),vec3(.24,.22,.20),step(.6,u)),dk); }
            float yk=1.-smoothstep(450.,750.,L); if(yk>.01&&q.y>0.){ /* KURAN KOD: her pencere kendi sayilarindan (u) ne tasiyacagini secer */
              float u2=fract(u*17.3), u3=fract(u*53.9), u4=fract(u*131.7), kir=0.; vec3 e2=d;
              float ak=texture2D(gurultu,vec2(q.x*.31+t*9.,q.y*.035+t*3.)).r; kir=smoothstep(.50,.80,ak)*.30+.22*(1.-smoothstep(.0,.35,abs(f.x-.5)*2.))*(1.-smoothstep(.05,.30,f.y))*step(.4,u3); e2*=1.-kir*(1.-pen*.7);                /* yagmur lekesi, pencere altinda akinti */
              if(q.y>1.){
                if(balkon>.5){
                  float al=dik(f,w,.06,.94,.28,.40); e2*=1.-.35*dik(f,w,.06,.94,-.02,.045);                                                                                            /* doseme alti golge */
                  if(tip>.62&&tip<=.86){ float cb=fract(f.x*22.), wc=w.x*22., bar=mix(smoothstep(.30-wc,.30+wc,abs(cb-.5)),.42,smoothstep(.35,.9,wc)); e2=mix(e2,mix(d*.55,vec3(.10,.10,.11),bar),dik(f,w,.06,.94,.07,.35)); }     /* demir parmaklik */
                  if(u2>.80){ vec3 tr=u4<.4?vec3(.50,.10,.08):u4<.7?vec3(.10,.24,.16):vec3(.52,.40,.20); float cz=step(.5,fract(f.x*9.)); cz=mix(cz,.5,smoothstep(.2,.6,w.x*9.)); e2=mix(e2,mix(tr,vec3(.66,.64,.58),cz*.7),dik(f,w,.03,.97,.80,.98)); e2*=1.-.35*dik(f,w,.05,.95,.66,.80); }                 /* tente ve golgesi */
                  else if(u2<.26){ float n6=floor(f.x*7.), r6=fract(sin(n6*41.3+u*97.)*4375.5), x6=fract(f.x*7.); vec3 rn=r6<.35?vec3(.72,.72,.70):r6<.55?vec3(.15,.24,.42):r6<.72?vec3(.52,.13,.12):r6<.86?vec3(.60,.50,.22):vec3(.20,.21,.23); float bk=smoothstep(.08,.08+w.x*7.,x6)*(1.-smoothstep(.90-w.x*7.,.90,x6))*step(.18,r6); e2=mix(e2,rn*.9,bk*dik(f,w,.10,.90,.36+.10*r6,.60)); }     /* camasir */
                } else {
                  if(u3>.72) e2=mix(e2,vec3(.60,.60,.58)*(.75+.25*step(.12,length((f-vec2(.62,.12))*vec2(1.,1.)))),dik(f,w,.45,.80,.03,.21));                                          /* klima dis unitesi */
                  if(u4>.55) e2=mix(e2,mix(vec3(.70,.67,.58),vec3(.40,.28,.18),step(.8,u4)),pen*step(f.y,.86)*step(.86-.5*fract(u*7.),f.y));                                          /* yari inik panjur */
                } }
              else if(fract(t*19.3)>.45){ vec3 tb=u2<.3?vec3(.45,.08,.07):u2<.55?vec3(.08,.18,.34):u2<.8?vec3(.60,.58,.52):vec3(.10,.28,.18); e2=mix(e2,tb,dik(f,w,.05,.95,.82,.96)); if(u4>.5) e2=mix(e2,tb*1.25,dik(f,w,.02,.98,.68,.80)); }                                  /* dukkan: yazisiz tabela, kucuk tente */
              d=mix(d,e2,yk); }
            c=mix(mix(a*.9,vec3(.17,.18,.19),.30),d,net); float de4=min(fract(q.x*.25),1.-fract(q.x*.25))*4.; c*=1.-.45*ayri*(1.-smoothstep(.03,.06+w.x,de4))*(1.-smoothstep(.1,.5,w.x));
          } else if(tur<1.5){
            /* HANGAR / DEPO / SANAYI: oluklu sac, ustte bant pencere, buyuk surgulu kapilar */
            float k=fract(t*7.3); vec3 a=k<.4?vec3(.56,.57,.57):k<.7?vec3(.62,.60,.55):k<.88?vec3(.36,.42,.48):vec3(.50,.52,.50); a*=.92+.12*g; float ol=fract(q.x*8.), wo=fwidth(q.x*8.); vec3 d=a*(1.-.13*smoothstep(.35,.5,abs(ol-.5))*(1.-smoothstep(.3,.8,wo)));
            d=mix(d,cam*1.1,dik(f,w,-.1,1.1,.80,.90)*(.55+.45*step(.06,abs(fract(q.x*4.)-.5)))); float kp=step(.62,fract(sin(floor(q.x)*7.1+t*50.)*917.3)); d=mix(d,a*.55,kp*dik(f,w,.10,.90,-.1,.62)); d=mix(d,a*.30,kp*dik(f,w,.49,.51,-.1,.62));
            c=mix(a*.86,d,net);
          } else if(tur<2.5){
            /* TERMINAL / OFIS / ALISVERIS: kat kat cam cephe, ince dikmeler, acik renk kat bandi */
            vec3 a=mix(vec3(.46,.47,.48),vec3(.62,.61,.58),fract(t*7.3)); float cm=dik(f,w,.03,.97,.20,.94); vec3 gk=mix(vec3(.05,.085,.10),gokAl(reflect(V,n),5.)*.55,.6); c=mix(mix(a,gk,.62),mix(a*.95,gk*(.85+.3*u),cm),net);
          } else if(kule){
            /* KULE: 0 boydan boya balkon bandi  1 cam giydirme, dikey bicaklar  2 iki renk dikey seritli konut  3 koyu izgara */
            float st=floor(fract(t*5.3)*3.999), s=fract(t*13.7), u3=fract(u*53.9); vec3 gk=mix(vec3(.12,.17,.20),min(gokAl(reflect(V,n),4.)*1.5,vec3(.85)),.62), a=mix(vec3(.60,.58,.53),vec3(.70,.69,.66),s), d;
            if(st<.5){ float b=dik(f,w,-.1,1.1,.02,.34); d=mix(gk*(.7+.4*u),a*.55,step(.72,u3)*dik(f,w,.05,.95,.34,.98)); d*=1.-.45*dik(f,w,-.1,1.1,.82,1.02); d=mix(d,a,b); d=mix(d,a*.86,dik(f,w,-.02,.05,-.1,1.1)*step(.5,fract(floor(q.x)*.25))); }
            else if(st<1.5){ vec3 cg=mix(gk*vec3(.85,1.,1.08),gk*vec3(1.1,.95,.75),step(.6,s)); d=cg*(.82+.3*u); d=mix(d,cg*.45,dik(f,w,-.1,1.1,.0,.10)); d=mix(d,vec3(.62,.63,.64),dik(f,w,.0,.08,-.1,1.1)*step(.5,fract(floor(q.x)*.5))); if(fract((q.y+floor(t*9.))/12.)<.083) d=vec3(.20,.21,.22); }
            else if(st<2.5){ float bl=floor(q.x/3.); vec3 r=s<.35?vec3(.52,.26,.17):s<.6?vec3(.30,.36,.42):s<.8?vec3(.58,.44,.24):vec3(.36,.37,.36); vec3 z=mix(a,r,step(.5,fract(bl*.5))); float pn=dik(f,w,.14,.86,.24,.86); d=mix(z,mix(gk*(.75+.4*u),vec3(.60,.57,.50),step(.76,u3)*.7),pn); d*=1.-.22*dik(f,w,-.1,1.1,-.02,.04); }
            else { vec3 k=mix(vec3(.17,.175,.18),vec3(.30,.27,.23),s); d=mix(k,gk*(.8+.5*u),dik(f,w,.10,.90,.14,.90)); d=mix(d,a*1.02,dik(f,w,-.1,1.1,-.02,.09)*step(.5,fract(q.y*.25))); }
            if(q.y<2.&&q.y>0.) d=mix(d,gk*.8,.7); c=mix(st<.5?mix(a,gk,.42):st<1.5?gk*.82:st<2.5?mix(a,gk,.40):mix(vec3(.22),gk,.6),d,net);
          } else {
            /* YAKIT DEPOSU, KULE GOVDESI: beyaz boyali sac, kaynak cizgileri */
            vec3 a=vec3(.66,.66,.64)*(.94+.1*g); c=a*(1.-.14*(1.-smoothstep(.02,.03+w.y,f.y))*net); }
          c*=.60+.40*smoothstep(-.5,7.,h); }
        float gg=bulutGolge(vP); /* onundeki binanin golgesi: duvarin gunese bakan dibinde yer golgedeyse alt katlar da golgede (ust sinir yaklasik) */
        if(n.y<.5&&L<binaGM*.95){ vec2 gy=normalize(gunYon.xz); float g3=textureLod(binaG,(vP.xz+gy*3.)/8000.,1.).r*.6+textureLod(binaG,(vP.xz+gy*9.)/8000.,1.).r*.4; gg*=1.-g3*(1.-smoothstep(4.,17.,h))*(1.-smoothstep(.7,.95,L/binaGM)); }
        c*=isikla(n,gg)*.95; if(n.y<.5) c*=.62+.38*smoothstep(0.,7.,h);   /* yerle temas koyulugu */
        c+=sehPencere(V,n,L,h,t,vD,vR.rgb,gunR*gg);
        gl_FragColor=vec4(sisle(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const v2 = []; for (let i = 0; i < 260; i++) v2.push(new THREE.Vector2());
  /* karo parca parca kurulur: her 24 binada bir durur, guncelle kare basina birkac milisaniye calistirir (tek karede kurmak goruntuyu takiltiyordu) */
  function* kurAdim(k) {
    const P = [], C = [], T = [], I = [], cx = k.kx * 1000 + 500, cz = k.kz * 1000 + 500, ur = k.uret ? yield* uret(k) : null, top = k.n + (ur ? ur.n : 0), KU = new Float32Array(top * 5), KO = new Uint32Array(top * 2), DU = [], TE = new Float32Array(1600).fill(-1e9); let p = k.yer, mx = 0, mn = 1e9, dv = k.dv; if (ur) yield;
    for (let b = 0; b < top; b++) { if (b % 24 === 23) yield; if (b === k.n) { dv = ur.d; p = 0; }
      const n = dv.getUint8(p), r = dv.getUint8(p + 1), g = dv.getUint8(p + 2), bl = dv.getUint8(p + 3), h = dv.getUint16(p + 4, true) / 10, f = dv.getUint8(p + 6), s = dv.getUint8(p + 7); p += 8;
      let ax = 0, az = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, alt = 1e9; const X = [], Z = [];
      for (let i = 0; i < n; i++) { const x = dv.getInt16(p, true) / 10, z = dv.getInt16(p + 2, true) / 10; p += 4; X.push(x); Z.push(z); ax += x; az += z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); alt = Math.min(alt, zemin(cx + x, cz + z)); }
      ax /= n; az /= n; const t = zemin(cx + ax, cz + az), ust = Math.max(t, alt + 1) + h, ilk = P.length / 3, tur = f >> 3 & 3, kat = tur === 1 ? 1 : Math.max(1, Math.round((ust - t) / (tur === 2 ? 4.2 : 3.1))), kod = tur === 0 && kat >= 14 ? 4 : tur, en1 = tur === 1 ? 7 : tur === 2 ? 3 : 3.2, blk = kod === 0 && kat < 9 && Math.abs(X.reduce((t, x, i) => t + x * Z[(i + 1) % n] - X[(i + 1) % n] * Z[i], 0)) / 2 > 400 ? 2048 : 0, ek = (x, y, z, b) => { P.push(x, y, z); C.push(r, g, bl, s); T.push(t); DU.push(kod * 4096 + 1 + blk + (b || 0), (y - t) * kat / (ust - t)); };
      KU.set([x0 + cx, x1 + cx, z0 + cz, z1 + cz, ust], b * 5); mx = Math.max(mx, ust); mn = Math.min(mn, alt); for (let j = Math.max(0, Math.floor((z0 + 500) / 25)); j <= Math.min(39, Math.floor((z1 + 500) / 25)); j++) for (let i = Math.max(0, Math.floor((x0 + 500) / 25)); i <= Math.min(39, Math.floor((x1 + 500) / 25)); i++) if (TE[j * 40 + i] < ust) TE[j * 40 + i] = ust;
      KO[b * 2] = ilk; KO[b * 2 + 1] = n;
      if (tur === 3 && h >= 40) {   /* KONTROL KULESI: ince govde, disa acilan boyun, camli kabin, cati, anten. Taban cizgisi gercek (OSM), bicim ve 45 m TAHMIN */
        const K = [[.6, alt - 1.5, 3], [.6, ust - 11, 3], [1.02, ust - 8.4, 3], [1.02, ust - 8.4, 2], [1.12, ust - 4.4, 2], [1.2, ust - 4.4, 3], [1.2, ust - 3.4, 3], [.12, ust - 3.4, 3], [.05, ust + 5, 3]];
        for (let e = 0; e + 1 < K.length; e++) { if (e === 2 || e === 4) continue; const v0 = P.length / 3; for (let i = 0; i <= n; i++) for (const o of [e, e + 1]) { const [m, y, tu] = K[o], j = i % n; P.push(ax + (X[j] - ax) * m, y, az + (Z[j] - az) * m); C.push(205, 205, 200, s); T.push(t); DU.push(tu * 4096 + 1 + i, tu === 2 ? o - e + (o === e ? .16 : 0) : (y - t) / 3.4); } for (let i = 0; i < n; i++) { const a = v0 + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
        continue; }
      for (let i = 0, bo = 0; i <= n; i++) { const j = i % n, l = (i + 1) % n; ek(X[j], alt - 1.5, Z[j], bo); ek(X[j], ust, Z[j], bo); bo += Math.max(1, Math.round(Math.hypot(X[l] - X[j], Z[l] - Z[j]) / en1)); }   /* kose 0 iki kez: son duvarin pencereleri de dogru sayilsin */
      for (let i = 0; i < n; i++) { const a = ilk + i * 2, c = a + 2; I.push(a, a + 1, c, c, a + 1, c + 1); }
      /* kiremit: renk kizil, 12 koseden az, 1.000 m2'den kucuk ve ortasindan butun kenarlari gorunen bina */
      let eg = f & 1; if (!eg && !tur && !(f & 2) && n <= 12 && ust - t < 21 && r > g * 1.13 && r > bl * 1.25 && (x1 - x0) * (z1 - z0) < 1500) { let art = 0, eks = 0, al = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, c = (X[i] - ax) * (Z[j] - az) - (X[j] - ax) * (Z[i] - az); al += c; if (c > .5) art++; else if (c < -.5) eks++; } eg = Math.abs(al) / 2 < 1000 && (!art || !eks); }
      if (eg && ust - t < 21) { /* 7 kattan yuksek bloklarin catisi duzdur */ const y = Math.min(3.4, .28 * Math.min(x1 - x0, z1 - z0)); ek(ax, ust + y, az); const m = ilk + n * 2 + 2; for (let i = 0; i < n; i++) I.push(ilk + i * 2 + 1, m, ilk + ((i + 1) % n) * 2 + 1); }
      else if (n === 4) I.push(ilk + 1, ilk + 5, ilk + 3, ilk + 1, ilk + 7, ilk + 5);
      else { const kn = v2.slice(0, n); for (let i = 0; i < n; i++) kn[i].set(X[i], Z[i]); for (const u of THREE.ShapeUtils.triangulateShape(kn, [])) I.push(ilk + u[0] * 2 + 1, ilk + u[2] * 2 + 1, ilk + u[1] * 2 + 1); }
      if (f & 2) { const R = .36 * Math.min(x1 - x0, z1 - z0), d0 = P.length / 3, A = 16, K = 5; for (let j = 0; j <= K; j++) for (let i = 0; i < A; i++) { const e = j / K * Math.PI / 2, q = i / A * Math.PI * 2; P.push(ax + Math.cos(q) * Math.cos(e) * R, ust + Math.sin(e) * R * .85, az + Math.sin(q) * Math.cos(e) * R); C.push(118, 124, 128, s); T.push(t); DU.push(1, 0); } for (let j = 0; j < K; j++) for (let i = 0; i < A; i++) { const a = d0 + j * A + i, c = d0 + j * A + (i + 1) % A; I.push(a, a + A, c, c, a + A, c + A); } }
    }
    yield; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); yield; g.setAttribute("renk", new THREE.BufferAttribute(new Uint8Array(C), 4, true)); g.setAttribute("taban", new THREE.BufferAttribute(new Float32Array(T), 1)); g.setAttribute("duv", new THREE.BufferAttribute(new Float32Array(DU), 2)); yield; g.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (mx + mn) / 2, 0), 790 + (mx - mn) / 2); const m = new THREE.Mesh(g, mal); m.position.set(cx, 0, cz); m.matrixAutoUpdate = false; m.updateMatrix(); k.mesh = m; k.kutu = KU; k.kose = KO; { const U = [1e9, -1e9, 1e9, -1e9], TA = []; for (let i = 0; i < KU.length; i += 5) { if (KU[i + 4] === 0 && KU[i] === 0) continue; U[0] = Math.min(U[0], KU[i]); U[1] = Math.max(U[1], KU[i + 1]); U[2] = Math.min(U[2], KU[i + 2]); U[3] = Math.max(U[3], KU[i + 3]); if (KU[i] < cx - 500 || KU[i + 1] > cx + 500 || KU[i + 2] < cz - 500 || KU[i + 3] > cz + 500) TA.push(KU[i], KU[i + 1], KU[i + 2], KU[i + 3], KU[i + 4]); } k.uc = U; k.tas = TA; } k.tepe = TE; k.zaman = 0; grup.add(m); return m;
  }
  let sayac = 0, isi = null; const kur = (k) => { for (const it = kurAdim(k); !it.next().done;); };
  function guncelle(px, py, pz, sinir) {
    sayac++; const M = U2.menzil.value, gorunur = py < M * 1.1, sira = [];
    for (const k of karo) { const d = Math.hypot(Math.max(0, Math.abs(px - k.kx * 1000 - 500) - 500), Math.max(0, Math.abs(pz - k.kz * 1000 - 500) - 500)); const a = gorunur && d < M; if (k.mesh) { k.mesh.visible = a; if (a) k.zaman = sayac; else if (sayac - k.zaman > 1800) { k.mesh.geometry.dispose(); grup.remove(k.mesh); k.mesh = null; k.kutu = k.tepe = k.kose = null; } } else if (a) sira.push([d, k]); }
    sira.sort((a, b) => a[0] - b[0]); if (sinir >= 900) { isi = null; for (const [, k] of sira) { kur(k); k.zaman = sayac; } return 0; }
    const t0 = performance.now(); while (performance.now() - t0 < sinir) { if (!isi) { const s = sira.find((q) => !q[1].mesh); if (!s) break; isi = { k: s[1], it: kurAdim(s[1]) }; } if (isi.it.next().done) { isi.k.zaman = sayac; isi = null; break; } } return performance.now() - t0;
  }
  /* acilis ekraninda beklerken pistin cevresini hazirlar: kalkista ufuk bos gorunmesin */
  function onkur(px, pz, m, sinir) { let is = null, en = 1e9; for (const k of karo) { const d = Math.hypot(Math.max(0, Math.abs(px - k.kx * 1000 - 500) - 500), Math.max(0, Math.abs(pz - k.kz * 1000 - 500) - 500)); if (d > m) continue; if (k.mesh) k.zaman = sayac; else if (d < en) { en = d; is = k; } }
    if (!isi && is) isi = { k: is, it: kurAdim(is) }; const t0 = performance.now(); while (isi && performance.now() - t0 < sinir) if (isi.it.next().done) { isi.k.zaman = sayac; isi.k.mesh.visible = false; isi = null; } return performance.now() - t0; }
  /* carpma: once kutu, sonra binanin gercek kose cizgisi (capraz duran binada kutunun kosesi bostur). 3 m: govde yari genisligi */
  function carp(x, y, z) {
    const L = cev.get(Math.floor(x / 1000) + "," + Math.floor(z / 1000)); if (L) for (const k of L) if (k.kutu && x > k.uc[0] - 3 && x < k.uc[1] + 3 && z > k.uc[2] - 3 && z < k.uc[3] + 3 && karoCarp(k, x, y, z)) return true; return false; }
  function karoCarp(k, x, y, z) {
    const B = k.kutu, P = k.mesh.geometry.attributes.position.array, qx = x - k.kx * 1000 - 500, qz = z - k.kz * 1000 - 500;
    for (let i = 0; i < B.length; i += 5) if (x > B[i] - 3 && x < B[i + 1] + 3 && z > B[i + 2] - 3 && z < B[i + 3] + 3 && y < B[i + 4]) {
      const a = k.kose[i / 5 * 2] * 3, n = k.kose[i / 5 * 2 + 1]; let ic = false; for (let e = 0; e < n; e++) { const p = a + e * 6, x1 = P[p], z1 = P[p + 2], x2 = P[p + 6], z2 = P[p + 8], dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((qx - x1) * dx + (qz - z1) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(qx - x1 - dx * t, qz - z1 - dz * t) < 3) return true; if (z1 > qz !== z2 > qz && qx < x1 + (qz - z1) / (z2 - z1) * dx) ic = !ic; } if (ic) return true; }
    return false; }
  /* o noktadaki (25 m hucre) en yuksek cati; bina yoksa cok dusuk sayi */
  function tepe(x, z) { const kx = Math.floor(x / 1000), kz = Math.floor(z / 1000), L = cev.get(kx + "," + kz); let h = -1e9; if (L) for (const k of L) { if (!k.tepe) continue; if (k.kx === kx && k.kz === kz) h = Math.max(h, k.tepe[Math.min(39, Math.floor((z - kz * 1000) / 25)) * 40 + Math.min(39, Math.floor((x - kx * 1000) / 25))]); else if (x > k.uc[0] && x < k.uc[1] && z > k.uc[2] && z < k.uc[3]) for (let i = 0, T = k.tas; i < T.length; i += 5) if (T[i + 4] > h && x > T[i] && x < T[i + 1] && z > T[i + 2] && z < T[i + 3]) h = T[i + 4]; } return h; }
  return { ortu: sehir ? ortu : null, sehirRenk: sehir && sehir.renk, grup, guncelle, onkur, carp, tepe, karo, kur, menzil: U2.menzil, catiM: U2.catiM, sayi: karo.reduce((a, k) => a + k.n, 0) };
}
