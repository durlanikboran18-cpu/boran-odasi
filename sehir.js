// Gece şehri: içi görünen pencereler, ıslak asfalt, ağaçlar, trafik ve Atakule
import * as THREE from 'three';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { rastgele, tuval, GURULTU } from './disari.js';
import { arabaFilosu } from './araba.js';

/* Sokak lambaları iki yanda 14 metrede bir durur. Işıkları gerçek lamba nesnesi yerine burada hesaplanır:
   her yüzey en yakın iki lambadan yayılan ışığı ve cilalı yüzeyler lambanın yansımasını alır. */
const LAMBA = `
const vec3 SARI=vec3(1.,.56,.2);
vec3 lambaIsik(vec3 p,vec3 n){float s=0.;for(int i=0;i<2;i++){float y=i==0?-1.:1.,z0=i==0?6.:-1.,d=mod(p.z-z0+7.,14.)-7.;vec3 l=vec3(y*4.7-p.x,5.75-p.y,-d);float m=dot(l,l);s+=max(dot(n,l)/sqrt(m)*.85+.15,0.)*22./(6.+m)*(1.-smoothstep(4.5,7.,abs(d))*.55);}return SARI*s;}
float lambaYansi(vec3 p,vec3 r,float en){if(r.y<.02)return 0.;float t=(5.75-p.y)/r.y;if(t<0.)return 0.;vec3 h=p+r*t;float s=0.;for(int i=0;i<2;i++){float y=i==0?-1.:1.,z0=i==0?6.:-1.,d=mod(h.z-z0+7.,14.)-7.;vec2 q=vec2(h.x-y*4.7,d)/max(t*en,.35);s+=exp(-dot(q,q));}return s;}`;

// gürültü her pikselde hesaplanmaz, döşenebilir tek dokudan okunur (r: yumuşak, g: katmanlı)
let gurultuT; const gurultu = () => {
  if (gurultuT) return gurultuT; const N = 512, d = new Uint8Array(N * N * 4), r = rastgele(99), kat = p => { const a = new Float32Array(p * p).map(() => r()); return (x, y) => { const X = x * p / N, Y = y * p / N, i = X | 0, j = Y | 0, f = X - i, g = Y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), A = a[j % p * p + i % p], B = a[j % p * p + (i + 1) % p], C = a[(j + 1) % p * p + i % p], E = a[(j + 1) % p * p + (i + 1) % p]; return (A + (B - A) * u) * (1 - v) + (C + (E - C) * u) * v; }; };
  const n = kat(64), l = [32, 64, 128, 256, 512].map(kat); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, a = .5; for (const k of l) { s += a * k(x, y); a *= .5; } const i = (y * N + x) * 4; d[i] = n(x, y) * 255; d[i + 1] = s * 255; d[i + 3] = 255; }
  gurultuT = new THREE.DataTexture(d, N, N); gurultuT.wrapS = gurultuT.wrapT = THREE.RepeatWrapping; gurultuT.magFilter = THREE.LinearFilter; gurultuT.minFilter = THREE.LinearMipmapLinearFilter; gurultuT.generateMipmaps = true; gurultuT.anisotropy = 4; gurultuT.needsUpdate = true; return gurultuT;
};
export function isikla(m, o = {}) {
  m.onBeforeCompile = s => {
    s.uniforms.gT = { value: gurultu() };
    Object.assign(s.uniforms, o.uni || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 wP;${o.kose || ''}`).replace('#include <fog_vertex>', `#include <fog_vertex>\nvec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      wP=(modelMatrix*wq).xyz;${o.koseGovde || ''}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wP;uniform sampler2D gT;vec2 gu(vec3 x){return ${o.dik ? 'vec2(x.x+x.z,x.y)' : 'x.xz+x.y*.37'};}float ns(vec3 x){return texture2D(gT,gu(x)/64.).r;}float fbm(vec3 x){return texture2D(gT,gu(x)/32.).g;}${LAMBA}${o.ust || ''}`);
    if (o.renk) f = f.replace('#include <color_fragment>', `#include <color_fragment>\n${o.renk}`);
    if (o.puruz) f = f.replace('#include <roughnessmap_fragment>', `float roughnessFactor=${o.puruz};`);
    if (o.metal) f = f.replace('#include <metalnessmap_fragment>', `float metalnessFactor=${o.metal};`);
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nvec3 wN=inverseTransformDirection(normal,viewMatrix);vec3 wV=normalize(wP-cameraPosition);${o.normal || ''}`);
    f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*lambaIsik(wP,wN)*${o.lamba || '1.'};${o.parlama ? `{float fr=.05+.95*pow(1.-abs(dot(wV,wN)),4.);totalEmissiveRadiance+=vec3(1.,.72,.42)*lambaYansi(wP,reflect(wV,wN),.07)*(fr*5.+.35)*${o.parlama};}` : ''}${o.isima ? `totalEmissiveRadiance+=${o.isima};` : ''}${o.son || ''}`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => (o.renk || '') + (o.son || '') + (o.parlama || '') + (o.kose || '');
  return m;
}

export function sehirKur(renderer) {
  const sahne = new THREE.Scene(), R = rastgele(23), D = new THREE.Object3D();
  sahne.fog = new THREE.FogExp2('#1a1d45', .0088);
  const kamera = new THREE.PerspectiveCamera(48, 1, .1, 700);
  sahne.add(new THREE.HemisphereLight('#5468c8', '#3a2a24', .55));
  const ay = new THREE.DirectionalLight('#8ea6ff', .5); ay.position.set(-30, 60, 40); sahne.add(ay);
  const zaman = { value: 0 };

  // gökyüzü: ufukta şehir ışığı, ince bulut, yıldız
  const gok = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: zaman }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t;varying vec3 p;${GURULTU}void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(vec3(.075,.085,.19),vec3(.008,.016,.07),smoothstep(0.,.42,y));c+=vec3(.42,.2,.07)*exp(-y*11.);float b=smoothstep(.45,.8,fbm(vec3(d.xz/(y+.16)*1.3+t*.006,3.)));c=mix(c,c*1.5+vec3(.05,.035,.05),b*.7*smoothstep(.02,.2,y));c+=vec3(.8,.88,1.)*smoothstep(.985,1.,ns(d*190.))*smoothstep(.12,.4,y)*(1.-b)*.9;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sahne.add(gok);

  /* binalar: cephe, balkon ve pencere arkasındaki odalar tamamen gölgelendiricide */
  const duvar = isikla(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9 }), {
    dik: true, kose: 'varying vec2 vU;flat varying vec3 vB;flat varying float vS;', koseGovde: 'vU=uv;vB=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vS=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.0713);',
    ust: `varying vec2 vU;flat varying vec3 vB;flat varying float vS;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+vS*91.7)*43758.5453);}
      float dk(vec2 p,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return q.x*q.y;}
      vec3 odaIci(vec2 f,vec3 d,vec3 B,vec2 id){ // pencerenin arkasındaki odaya ışın yolla
        vec3 p=vec3(f*B.xy,0.),i=1./(d+vec3(1e-4)),k=(step(0.,d)*B-p)*i;float t=min(k.x,min(k.y,k.z));vec3 q=p+d*t,u=q/B;
        float a=h2(id+3.),b=h2(id+7.);vec3 duv=mix(vec3(.95,.74,.46),mix(vec3(.62,.74,.86),vec3(.86,.55,.42),b),step(.62,a)),c;
        if(k.z<=t+1e-4){c=duv;float t1=dk(u.xy,vec2(.12+b*.3,.5),vec2(.4+b*.3,.76),vec2(.006));c=mix(c,vec3(.24,.16,.12)+.35*vec3(a,b,.4)*step(.02,t1),t1);c=mix(c,vec3(.2,.1,.07),dk(u.xy,vec2(.55-b*.4,0.),vec2(.95-b*.4,.3+a*.12),vec2(.008)));if(a>.55)c=mix(c,vec3(.17,.09,.06)+.5*vec3(fract(floor(u.x*40.)*.37),fract(floor(u.x*40.)*.71),.2)*step(.3,fract(u.y*7.)),dk(u.xy,vec2(.72,.0),vec2(.96,.72),vec2(.006)));}
        else if(k.y<=t+1e-4)c=d.y>0.?vec3(1.,.93,.8)*(1.+2.5*exp(-dot(u.xz-.5,u.xz-.5)*60.)):vec3(.3,.17,.1);else c=duv*.72;
        vec3 l=vec3(.5,.9,.5)*B-q;return c*(1.1/(.55+dot(l,l)*.2));}`,
    renk: `
      vec3 dN=normalize(cross(dFdx(wP),dFdy(wP)));vec2 bo=vec2(abs(dN.x)>.5?vB.z:vB.x,vB.y),say=max(vec2(1.),floor(bo/vec2(2.9,3.15)+.5)),hc=vU*say,id=floor(hc),f=fract(hc);vec3 B=vec3(bo/say,3.6);
      vec2 aw=clamp(fwidth(hc),vec2(.002),vec2(.5));float zem=step(id.y,.5),tip=h2(vec2(id.x,9.)),bal=step(.58,tip)*(1.-zem);
      vec2 a=mix(vec2(.27,.3),vec2(.09,.1),max(bal,zem)),b=mix(vec2(.73,.8),vec2(.91,.8),max(bal,zem));
      float pn=dk(f,a,b,aw),cer=dk(f,a-vec2(.035,.03),b+vec2(.035,.03),aw)-pn,kas=max(1.-smoothstep(.012,.012+aw.x,abs(f.x-.5)),zem*0.);
      float h=h2(id),yan=step(zem>.5?.3:.6,h),leke=fbm(vec3(wP.xz*.35,wP.y*.12)+vS*20.);
      vec3 ton=mix(vec3(.30,.27,.25),mix(vec3(.42,.36,.28),vec3(.25,.28,.33),step(.5,vS)),fract(vS*7.));ton*=.62+leke*.62;
      ton*=1.-.35*(1.-smoothstep(0.,.03+aw.y,abs(f.y-.02)));ton*=1.-.25*smoothstep(.5,.9,fbm(vec3(wP.xz*1.4,wP.y*.18)))*smoothstep(.3,0.,f.y);
      float golg=dk(f,a-vec2(-.0,.12),vec2(b.x,a.y),aw);ton*=1.-golg*.18;ton=mix(ton,vec3(.52,.5,.47),cer);
      float klima=step(.8,h2(id+13.))*(1.-bal)*(1.-zem),kd=dk(f,vec2(.76,.32),vec2(.95,.5),aw)*klima;ton=mix(ton,vec3(.5)-.3*step(length((f-vec2(.855,.41))*vec2(1.,1.1)),.07),kd);
      float kor=bal*dk(f,vec2(.03,.0),vec2(.97,.36),aw),cub=max(smoothstep(.34-aw.y,.34,f.y),1.-smoothstep(.12,.16+aw.x*8.,abs(fract(f.x*13.)-.5)*1.));cub=mix(cub,.35,smoothstep(.02,.09,aw.x));kor*=max(cub,1.-smoothstep(.05,.05+aw.y,f.y));
      float cam=pn*(1.-kas*(1.-zem))*(1.-kor),puruz=mix(.92,.05,cam);vec3 isi=vec3(0.);
      diffuseColor.rgb*=mix(ton,vec3(.02,.025,.035),pn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.06,.07),max(kor,pn*kas*(1.-zem)));
      if(cam>.01){vec3 V=normalize(wP-cameraPosition),T=cross(vec3(0.,1.,0.),dN);vec3 d=vec3(dot(V,T),V.y,max(-dot(V,dN),.02));
        vec3 o=odaIci(f,d,B,id);float pr=h2(id+21.),sol=smoothstep(b.x-a.x,0.,0.);float pe=step(.45,pr)*max(step(f.x,a.x+(b.x-a.x)*(.12+pr*.22)),step(b.x-(b.x-a.x)*(.1+pr*.2),f.x))*(1.-zem);
        o=mix(o,mix(vec3(.9,.55,.26),vec3(.75,.3,.2),step(.8,pr))*(.55+.3*sin(f.x*150.)*step(aw.x,.02))*.9,pe);
        if(zem>.5){vec2 g=(f-a)/(b-a);float rf=fract(g.y*4.+.02),ur=h2(floor(vec2(g.x*11.,g.y*4.))+id*17.);o*=vec3(1.05,.84,.58)*.62;
          float raf=step(g.y,.8)*step(.42,h),bo=smoothstep(.25+ur*.5,.24+ur*.5,rf)*step(abs(fract(g.x*11.)-.5),.36);o=mix(o,mix(vec3(.75,.2,.12),mix(vec3(.12,.34,.5),vec3(.85,.62,.2),step(.6,ur)),step(.33,ur))*(.45+.4*g.y),raf*bo*step(.12,ur));o*=1.-raf*step(.93,rf)*.7;
          float kp=(1.-raf)*0.+step(.7,h2(id+5.))*step(abs(g.x-.8),.13)*step(g.y,.86);o=mix(o,vec3(.1,.07,.05)+o*.25,kp);}
        isi=o*cam*yan*mix(.85,1.5,zem);isi+=cam*(1.-yan)*vec3(.005,.007,.014);}
      if(zem>.5){float ten=dk(f,vec2(.05,.82),vec2(.95,.97),aw);vec3 tr=h<.5?vec3(.5,.05,.04):h<.75?vec3(.04,.25,.2):vec3(.06,.12,.4);diffuseColor.rgb=mix(diffuseColor.rgb,mix(tr,vec3(.6),step(.5,fract(f.x*9.))*.8),ten);isi+=ten*yan*tr*.5;}`,
    puruz: 'puruz', isima: 'isi', lamba: '1.35'
  });
  const dam = isikla(new THREE.MeshStandardMaterial({ roughness: 1, color: '#fff' }), { lamba: '0.', renk: `float n0=fbm(wP*vec3(.6,1.,.6)),n1=ns(wP*vec3(3.,1.,3.));diffuseColor.rgb*=vec3(.075,.08,.095)*(.6+n0*1.1)*(.85+n1*.3);` });
  const kutu = new THREE.BoxGeometry(1, 1, 1); kutu.translate(0, .5, 0); const binalar = [];
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 17; i++) for (let k = 0; k < 6; k++) {
    const h = 15 + R() * 15 + k * 1.5; if (s > 0 && k === 0 && i === 3) { binalar.push([15, 26, -i * 13, 14, 12.2]); continue; }
    binalar.push([s * (15 + k * 16 + R() * 1.5), h, -i * 13 + R() * 2, 14 - R() * 2, 12.2 - R() * 1.2]);
  }
  const orgu = new THREE.InstancedMesh(kutu, [duvar, duvar, dam, dam, duvar, duvar], binalar.length);
  binalar.forEach(([x, h, z, w, d], i) => { D.position.set(x, 0, z); D.scale.set(w, h, d); D.updateMatrix(); orgu.setMatrixAt(i, D.matrix); }); orgu.frustumCulled = false; sahne.add(orgu);
  // çatı kenarı, merdiven kulesi, su deposu, güneş paneli, çanak anten
  const cm = isikla(new THREE.MeshStandardMaterial({ roughness: .85, vertexColors: true }), { lamba: '0.' }), par = [], boya = (g, r) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(r); for (let i = 0; i < n; i++) k.toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; }, kt = (w, h, d, x, y, z, r, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); par.push(boya(g, r)); };
  for (const [x, h, z, w, d] of binalar) { if (Math.abs(x) > 52) continue;
    for (const s of [-1, 1]) { kt(.25, .7, d, x + s * (w / 2 - .12), h + .35, z, '#5b5a62'); kt(w, .7, .25, x, h + .35, z + s * (d / 2 - .12), '#5b5a62'); }
    const kx = x + (R() - .5) * 5, kz = z + (R() - .5) * 4; kt(3, 2.4, 3.4, kx, h + 1.2, kz, '#4a4a55'); kt(3.4, .2, 3.8, kx, h + 2.5, kz, '#66656e'); kt(.05, 1.9, .9, kx - 1.52, h + .95, kz, '#22252f');
    if (R() < .7) { const g = new THREE.CylinderGeometry(.75, .75, 1.6, 18); g.translate(x + 3.4, h + 1.3, z - 3); par.push(boya(g, '#8d9099')); }
    if (R() < .6) for (let i = 0; i < 3; i++) { kt(1, .06, 1.8, x - 4 + i * 1.15, h + .75, z + 3, '#0e1a3c', .6); }
    if (R() < .7) { const g = new THREE.SphereGeometry(.55, 14, 8, 0, 6.3, 0, 1.1); g.rotateX(1.1); g.translate(x + 2, h + 1.2, z + 3.6); par.push(boya(g, '#a9abb3')); }
    if (R() < .5) kt(.05, 3.4, .05, x - 2, h + 1.7, z - 3.5, '#6b6e78');
  }
  sahne.add(new THREE.Mesh(mergeGeometries(par), cm));

  /* trafik ve ıslak yol */
  const filo = arabaFilosu(sahne, isikla, R);
  const yol = isikla(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .6 }), {
    uni: { ar: filo.uni }, ust: `uniform vec3 ar[${filo.adet}];`,
    renk: `float uz=length(wP-cameraPosition),ya=clamp(1.-uz/60.,0.,1.);float ta=ns(wP*vec3(26.,1.,26.))*.6+ns(wP*vec3(61.,1.,61.))*.4,bl=fbm(vec3(wP.xz*.22,1.)),su=smoothstep(.56,.68,fbm(vec3(wP.xz*vec2(.42,.2),7.)));
      vec3 as=vec3(.05,.052,.058)*(.6+bl*.7)*(1.+(ta-.5)*1.1*ya);float tk=exp(-pow((abs(abs(wP.x)-1.75)-.75)*3.,2.));as*=1.-tk*.18;float ya2=smoothstep(.62,.7,fbm(vec3(wP.x*3.,wP.z*.5,3.)))*exp(-pow((abs(wP.x)-1.75)*1.6,2.));as*=1.-ya2*.4;
      float cat=1.-smoothstep(.0,.035,abs(fbm(vec3(wP.xz*.55,11.))-.5));as*=1.-cat*.45*ya;
      float se=(1.-smoothstep(.06,.075,abs(wP.x)))*step(fract(wP.z/5.),.5);se=max(se,(1.-smoothstep(.05,.065,abs(abs(wP.x)-3.05))));float gz=abs(mod(wP.z+30.,52.)-26.);se=max(se,step(gz,1.6)*step(fract(wP.x/1.05),.52)*step(abs(wP.x),4.6));se*=.55+.45*smoothstep(.35,.55,ta*.5+bl*.5);
      as=mix(as,vec3(.5,.48,.44),se*.8);diffuseColor.rgb=as*(1.-su*.45);float puruz=mix(.55,.07,su);
      float mk=length(vec2(wP.x-1.,mod(wP.z,26.)-13.));diffuseColor.rgb*=mk<.42?.45+.35*step(.5,fract(mk*9.)):1.;`,
    puruz: 'puruz',
    normal: `{vec2 e=vec2(.03,0.);vec3 q=wP*vec3(9.,1.,9.);float g0=ns(q);vec2 eg=vec2(ns(q+vec3(.35,0.,0.))-g0,ns(q+vec3(0.,0.,.35))-g0)*mix(.16,.012,su)*(.25+ya);wN=normalize(vec3(-eg.x,1.,-eg.y));normal=normalize((viewMatrix*vec4(wN,0.)).xyz);}`,
    lamba: '2.3',
    son: `{vec3 r=reflect(wV,wN);float fr=.06+.94*pow(1.-max(-dot(wV,wN),0.),4.),en=mix(.16,.05,su);totalEmissiveRadiance+=vec3(1.,.5,.16)*lambaYansi(wP,r,en)*fr*mix(1.1,4.5,su);
      for(int i=0;i<${filo.adet};i++){vec3 a=ar[i];float il=(wP.z-a.y)*a.z,yx=wP.x-a.x;if(abs(il)>34.)continue;float o=il-2.1;
        if(o>0.){float g=0.;for(int k=0;k<2;k++){float d=yx-(k==0?-.66:.66);g+=exp(-d*d/(.25+o*o*.035));}totalEmissiveRadiance+=(diffuseColor.rgb*3.2+.012)*vec3(1.,.9,.74)*g*smoothstep(0.,2.2,o)*5./(3.+o*o*.09);}
        else if(il<-2.1){float d=-il-2.1;totalEmissiveRadiance+=(diffuseColor.rgb*2.+.01)*vec3(1.,.05,.02)*exp(-yx*yx*.7-d*d*.35)*1.6;}
        for(int k=0;k<2;k++){float sg=k==0?1.:-1.;vec2 L=vec2(a.x,a.y+a.z*sg*2.17);float y=k==0?.64:.76,t=y/max(r.y,.01);vec2 h=wP.xz+r.xz*t-L;h.x=abs(h.x)-.66;h/=max(vec2(.12)+t*vec2(en*.8,en*3.),.1);float gor=k==0?smoothstep(0.,.3,-r.z*a.z*sg):smoothstep(0.,.3,-r.z*a.z*sg);totalEmissiveRadiance+=(k==0?vec3(1.,.88,.7)*5.:vec3(1.,.05,.02)*3.4)*exp(-dot(h,h))*fr*gor*mix(.7,1.9,su);}}}`
  });
  const zem = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 280), yol); zem.rotation.x = -Math.PI / 2; zem.position.set(0, .05, -110); sahne.add(zem);
  const kal = isikla(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .8 }), { lamba: '1.3', renk: `vec2 kq=wP.xz/vec2(.42,.42);kq.x+=floor(kq.y)*.5;vec2 kf=abs(fract(kq)-.5);float ky=smoothstep(60.,15.,length(wP-cameraPosition));float kd=smoothstep(.44,.49,max(kf.x,kf.y))*ky;diffuseColor.rgb*=vec3(.2,.185,.175)*(.7+.4*h_(floor(kq)))*(.7+fbm(wP*.8)*.6)*(1.-kd*.55);if(abs(abs(wP.x)-5.2)<.16)diffuseColor.rgb=vec3(.3,.29,.28)*(.7+fbm(wP*2.)*.5);`, ust: 'float h_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' });
  for (const x of [-6.7, 6.7]) { const k = new THREE.Mesh(new THREE.BoxGeometry(3.3, .22, 280), kal); k.position.set(x, .11, -110); sahne.add(k); }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ color: '#0b0c12', roughness: 1 })); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, -120); sahne.add(top);

  // sokak lambaları: direk, kol, başlık
  const hale = tuval(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#ffe3a0'); g.addColorStop(.12, '#ffb45a90'); g.addColorStop(.4, '#ff9a3024'); g.addColorStop(1, '#ff900000'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const haleM = new THREE.SpriteMaterial({ map: hale, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .8 });
  const dir = []; { const a = (g, r) => dir.push(boya(g, r)); let g = new THREE.CylinderGeometry(.055, .09, 5.9, 12); g.translate(0, 2.95, 0); a(g, '#20242c'); g = new THREE.CylinderGeometry(.13, .16, .6, 12); g.translate(0, .3, 0); a(g, '#20242c'); g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 5.8, 0), new THREE.Vector3(0, 6.15, 0), new THREE.Vector3(.85, 6.05, 0)), 10, .035, 8); a(g, '#20242c'); g = new THREE.BoxGeometry(.62, .1, .24); g.translate(1, 6, 0); a(g, '#2a2f38'); }
  const dm = new THREE.InstancedMesh(mergeGeometries(dir), isikla(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .6 }), {}), 28), am = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .04, .18), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 4.6, 2.2) }), 28);
  for (let i = 0; i < 28; i++) { const s = i % 2 ? 1 : -1, z = 6 - i * 7; D.scale.setScalar(1); D.position.set(s * 5.7, .2, z); D.rotation.set(0, s > 0 ? Math.PI : 0, 0); D.updateMatrix(); dm.setMatrixAt(i, D.matrix); D.position.set(s * 4.7, 6.13, z); D.updateMatrix(); am.setMatrixAt(i, D.matrix); const h = new THREE.Sprite(haleM); h.position.set(s * 4.7, 6, z); h.scale.setScalar(4.6); sahne.add(h); } dm.frustumCulled = am.frustumCulled = false; sahne.add(dm, am);

  /* ağaçlar: gövde ve yaprak demetleri */
  const yp = tuval(256, 256, (c, w) => { const r = rastgele(6); c.clearRect(0, 0, w, w); for (let i = 0; i < 150; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 100, l = 13 + r() * 13; c.save(); c.translate(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); c.rotate(r() * 6.28); c.fillStyle = `hsl(${74 + r() * 34} ${22 + r() * 18}% ${16 + r() * 18}%)`; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -l * .62, l, 0); c.quadraticCurveTo(0, l * .62, -l, 0); c.fill(); c.strokeStyle = '#ffffff22'; c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.stroke(); c.restore(); } });
  const YS = 46, AS = 40, yg = new THREE.PlaneGeometry(1.25, 1.25), dis = new Float32Array(YS * AS * 3), yn = new THREE.InstancedMesh(yg, isikla(new THREE.MeshStandardMaterial({ map: yp, alphaTest: .45, side: THREE.DoubleSide, roughness: .75 }), {
    uni: { t: zaman }, kose: 'attribute vec3 dis;varying vec3 vDs;uniform float t;', koseGovde: 'vDs=dis;', ust: 'varying vec3 vDs;', normal: 'wN=normalize(vDs);normal=normalize((viewMatrix*vec4(wN,0.)).xyz);', lamba: '(.55+.9*smoothstep(-1.,.4,-vDs.y))' }), YS * AS);
  const gv = new THREE.CylinderGeometry(.09, .16, 3.4, 8); gv.translate(0, 1.7, 0); const go = new THREE.InstancedMesh(gv, isikla(new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 1 }), {}), AS); let n = 0;
  for (let i = 0; i < AS; i++) { const s = i % 2 ? 1 : -1, X = s * (6.05 + R() * .3), Z = 2.5 - i * 4.9, b = .85 + R() * .4; D.position.set(X, .1, Z); D.rotation.set(0, 0, (R() - .5) * .08); D.scale.setScalar(b); D.updateMatrix(); go.setMatrixAt(i, D.matrix);
    for (let k = 0; k < YS; k++) { const v = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize(), q = .55 + R() * .75; D.position.set(X + v.x * q * 1.15 * b, (4.1 + v.y * q * 1.35) * b, Z + v.z * q * 1.15 * b); D.rotation.set(R() * 6, R() * 6, R() * 6); D.scale.setScalar(b * (.7 + R() * .55)); D.updateMatrix(); yn.setMatrixAt(n, D.matrix); yn.setColorAt(n, new THREE.Color().setScalar(.45 + q * .6)); v.toArray(dis, n * 3); n++; } }
  yg.setAttribute('dis', new THREE.InstancedBufferAttribute(dis, 3)); yn.frustumCulled = go.frustumCulled = false; sahne.add(yn, go);
  // sokağın üstündeki tel ışıklar
  const tel = []; for (let k = 0; k < 9; k++) for (let i = 0; i <= 18; i++) { const x = i / 18 * 2 - 1; tel.push(x * 7.6, 10.6 + x * x * 1.7, -14 - k * 17); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tel, 3)); sahne.add(new THREE.Points(tg, new THREE.PointsMaterial({ map: hale, color: '#ffd58a', size: .7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

  /* Atakule: aşağıdan aydınlatılmış beton gövde, camlı küre */
  const ata = new THREE.Group(), be = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 p,n;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: `varying vec3 p,n;${GURULTU}void main(){float y=p.y;vec3 c=vec3(.36,.34,.4)*(.7+.4*fbm(vec3(atan(n.x,n.z)*5.,y*.15,1.)));float l=.12+.5*max(n.z*.6+n.x*.5,0.);vec3 i=vec3(.45,.5,.95)*l+vec3(1.,.62,.3)*(exp(-y*.05)*1.1+.55*exp(-abs(y-47.)*.12));gl_FragColor=vec4(c*i,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }), is = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.55, .7), fog: false }), ck = new THREE.MeshBasicMaterial({ color: '#10162c', fog: false });
  const sil = (a, b, h, y, m = be) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 40), m); o.position.y = y; ata.add(o); };
  sil(2.4, 3.4, 62, 31); sil(9, 4, 5, 64.5); sil(9.4, 9.4, .5, 67.3, is); sil(9.2, 9.3, 1.6, 68.3, ck); sil(9.4, 9.4, .25, 69.3, is); sil(9, 9.3, 1.8, 70.4); sil(6.5, 9, 2.4, 72.4); sil(6, 6, .7, 74, is); sil(1, 6, 5, 77); sil(.25, .5, 22, 90);
  const kir = new THREE.Sprite(new THREE.SpriteMaterial({ map: hale, color: new THREE.Color(4, .25, .15), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); kir.position.y = 101; kir.scale.setScalar(7); ata.add(kir); ata.position.set(-1.5, 0, -205); ata.scale.setScalar(.82); sahne.add(ata);
  const nn = 1700, p = new Float32Array(nn * 3), rk = new Float32Array(nn * 3); for (let i = 0; i < nn; i++) { const x = (R() - .5) * 420, d = R(); p.set([x, 4 + d * 24 + Math.sin(x * .02) * 7, -190 - d * 60], i * 3); const w = R(); rk.set([1, .62 + w * .25, .25 + w * .45], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(p, 3)); pg.setAttribute('color', new THREE.BufferAttribute(rk, 3)); sahne.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, vertexColors: true, fog: false })));

  /* girilecek pencere (sokağa bakan sağ apartman) */
  const pc = new THREE.Group(); pc.position.set(7.93, 14, -39); pc.rotation.y = -Math.PI / 2; sahne.add(pc);
  const ic = tuval(256, 256, (c, w, h) => {
    const g = c.createRadialGradient(80, 120, 10, 110, 130, 190); g.addColorStop(0, '#fff0c2'); g.addColorStop(.4, '#ffbd58'); g.addColorStop(1, '#b5561a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#4a1d12'; c.fillRect(150, 60, 70, 150); c.fillRect(30, 170, 130, 12); c.fillRect(38, 180, 8, 60); c.fillRect(146, 180, 8, 60); c.beginPath(); c.moveTo(60, 110); c.lineTo(92, 96); c.lineTo(100, 122); c.fill(); c.lineWidth = 4; c.strokeStyle = '#4a1d12'; c.beginPath(); c.moveTo(74, 108); c.lineTo(52, 138); c.lineTo(62, 170); c.stroke();
  });
  pc.add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: ic, color: new THREE.Color(1.35, 1.25, 1.1), fog: false })));
  const cer = new THREE.MeshStandardMaterial({ color: '#cfcac0', roughness: .6 });
  for (const [w, h, x, y] of [[4, .2, 0, 1.9], [4.4, .26, 0, -1.92], [.2, 4, -1.9, 0], [.2, 4, 1.9, 0], [.12, 3.6, 0, 0], [3.6, .1, 0, .7]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), cer); b.position.set(x, y, .12); pc.add(b); }
  const ph = new THREE.Sprite(haleM.clone()); ph.scale.setScalar(11); ph.position.z = .8; ph.material.opacity = .5; pc.add(ph);

  // sokağın kendisi bir kez çevre yansıması olarak pişirilir: boya ve camlar gerçek sokağı yansıtır
  { filo.kare(3); const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), kk = new THREE.CubeCamera(.5, 600, rt); kk.position.set(0, 2.2, -30); sahne.add(kk); const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; kk.update(renderer, sahne); renderer.toneMapping = tm; const pm = new THREE.PMREMGenerator(renderer); sahne.environment = pm.fromCubemap(rt.texture).texture; sahne.environmentIntensity = .62; pm.dispose(); rt.dispose(); sahne.remove(kk); }

  const A = new THREE.Vector3(2, 62, 34), Bn = new THREE.Vector3(-2.2, 8.6, 4), C = new THREE.Vector3(-3.6, 14.6, -31), E = new THREE.Vector3(6.6, 14, -39);
  const hA = new THREE.Vector3(0, 0, -26), hB = new THREE.Vector3(.7, 4.4, -34), hE = new THREE.Vector3(11, 14, -39);
  const egri = new THREE.CatmullRomCurve3([A, Bn, C, E], false, 'centripetal'), P = new THREE.Vector3(), H = new THREE.Vector3(), fv = new THREE.Vector3();
  const gec = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  return { sahne, kamera, kare(k, t, fare, dar) {
    // 0: tepeden dalış, ~.38: sokağın üstünde durak, 1: pencerenin içi
    const w = gec(0, .36, k) * .335 + gec(.44, 1, k) * .665; zaman.value = t;
    egri.getPoint(w, P); H.copy(hA).lerp(hB, gec(0, .36, k)).lerp(hE, gec(.46, .86, k));
    kamera.position.copy(P).add(fv.set(fare.x * .7 * (1 - k), fare.y * .5 * (1 - k), 0));
    kamera.lookAt(H); kamera.rotation.z += Math.sin(Math.min(1, k) * Math.PI) * .05;
    const f = dar ? 66 : 48; if (kamera.fov !== f) { kamera.fov = f; kamera.updateProjectionMatrix(); }
    filo.kare(t); kir.material.opacity = .35 + .65 * Math.max(0, Math.sin(t * 2.2));
  } };
}
