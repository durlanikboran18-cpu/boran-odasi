// Arabalar: gövde kesitlerden örülür; boya, camlar, farlar, ızgara, plaka ve kapı çizgileri gölgelendiricide çizilir
import * as THREE from 'three';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';

const ara = (l, z) => { // l: [z, ...değerler] satırları arasında yumuşak geçiş
  let i = 0; while (i < l.length - 2 && z < l[i + 1][0]) i++;
  const a = l[i], b = l[i + 1], k = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0]))), y = k * k * (3 - 2 * k) * .5 + k * .5;
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * y);
};
function orgu(kesitler, tur) {
  const n = kesitler[0].length, p = [], e = [], t = [], ix = [];
  for (const k of kesitler) for (const q of k) { p.push(q[0], q[1], q[2]); e.push(q[3] || 0); t.push(tur); }
  for (let i = 0; i < kesitler.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('kenar', new THREE.Float32BufferAttribute(e, 1)); g.setAttribute('tur', new THREE.Float32BufferAttribute(t, 1)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const ayna = y => [...y.map(q => [-q[0], q[1], q[2], q[3]]), ...y.slice(0, -1).reverse()];

function govde() {
  // z, yarım genişlik, bel yüksekliği, alt
  const G = [[2.17, .5, .58, .4], [2.13, .68, .66, .3], [2.02, .8, .73, .25], [1.75, .88, .8, .22], [1.2, .905, .87, .2], [.8, .91, .92, .2], [0, .92, .95, .2], [-1, .92, .965, .2], [-1.6, .91, .985, .22], [-1.95, .87, .97, .26], [-2.1, .8, .9, .3], [-2.17, .6, .74, .4]];
  const k = []; for (let i = 0; i <= 52; i++) { const z = 2.17 - i / 52 * 4.34, [w, h, b] = ara(G, z), o = h - b; k.push(ayna([[0, b, z], [w * .82, b, z], [w * .95, b + .05, z], [w * .985, b + o * .3, z], [w, b + o * .55, z], [w * .985, b + o * .78, z], [w * .95, h - .035, z], [w * .88, h, z], [w * .5, h + .022, z], [0, h + .03, z]])); }
  k.unshift(k[0].map(q => [q[0] * .2, .5 + (q[1] - .5) * .3, 2.185])); k.push(k[k.length - 1].map(q => [q[0] * .2, .58 + (q[1] - .58) * .3, -2.185]));
  // kabin: z, tavan yüksekliği
  const T = [[.98, .9], [.9, .93], [.3, 1.36], [.05, 1.42], [-.5, 1.45], [-1.0, 1.4], [-1.25, 1.33], [-1.72, 1.03], [-1.8, .95]], c = [];
  for (let i = 0; i <= 40; i++) { const z = .98 - i / 40 * 2.78, [y] = ara(T, z), q = y - .9, w = .82 - q * .42, W = .82; c.push(ayna([[W, .9, z], [W - q * .14, .9 + q * .33, z], [W - q * .29, .9 + q * .68, z], [w + .012, y - .028, z, 1], [w - .035, y - .004, z, 1], [w * .7, y + .012, z], [0, y + .022, z]])); }
  const d = [orgu(k, 0), orgu(c, 1)];
  for (const s of [-1, 1]) { const a = new THREE.SphereGeometry(.1, 12, 8); a.scale(.9, .62, .5); a.translate(s * .99, .98, .62); const n = a.attributes.position.count; a.setAttribute('kenar', new THREE.Float32BufferAttribute(new Float32Array(n), 1)); a.setAttribute('tur', new THREE.Float32BufferAttribute(new Float32Array(n).fill(2), 1)); a.deleteAttribute('uv'); d.push(a); }
  return mergeGeometries(d);
}
function teker() {
  const boya = (g, r) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(r); for (let i = 0; i < n; i++) k.toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
  const l = [boya(new THREE.LatheGeometry([[.215, -.1], [.3, -.105], [.325, -.08], [.33, 0], [.325, .08], [.3, .105], [.215, .1]].map(p => new THREE.Vector2(...p)), 32), '#0b0b0d'), boya(new THREE.LatheGeometry([[.225, -.1], [.2, -.085], [.19, .02], [.19, .085], [.215, .1]].map(p => new THREE.Vector2(...p)), 32), '#aab0ba'), boya(new THREE.CylinderGeometry(.19, .19, .02, 24), '#17181c'), boya(new THREE.CylinderGeometry(.045, .05, .17, 12), '#c8ccd4')];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(.034, .15, .19); g.translate(s * .018, 0, .11); g.rotateY(i / 5 * Math.PI * 2 + s * .08); l.push(boya(g, '#c8ccd4')); }
  const g = mergeGeometries(l); g.rotateZ(Math.PI / 2); return g;
}

/* isikla: sokak lambası ışığını malzemeye ekleyen işlev (sehir.js) */
export function arabaFilosu(sahne, isikla, R, giden = 20, duran = 16) {
  const N = giden + duran, D = new THREE.Object3D(), RENK = ['#8f1018', '#c9ccd2', '#0f1216', '#e9e7e1', '#123a78', '#4b5058', '#b98a16', '#0d3b2e'];
  const boya = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .38, metalness: .35, clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide });
  isikla(boya, {
    kose: 'attribute float kenar,tur,far;varying float vK,vT,vF;varying vec3 vL,vLn;', koseGovde: 'vK=kenar;vT=tur;vF=far;vL=position;vLn=normal;',
    ust: `varying float vK,vT,vF;varying vec3 vL,vLn;
      float ku(vec2 p,vec2 m,vec2 b){vec2 d=abs(p-m)-b;return 1.-smoothstep(-.006,.006,max(d.x,d.y));}
      float cz(float a,float g){return 1.-smoothstep(g,g+.006,abs(a));}`,
    renk: `
      float ax=abs(vL.x),yan=smoothstep(.5,.8,abs(vLn.x)),puruz=.38,metal=.35,kat=1.;vec3 isi=vec3(0.);
      if(vT<.5){
        for(int i=0;i<2;i++){float wz=i==0?1.34:-1.34;float r=length(vec2(vL.z-wz,vL.y-.33));if(r<.385&&ax>.45&&vL.y<.74)discard;if(r<.42&&ax>.6)diffuseColor.rgb*=.25;}
        float kapi=max(max(cz(vL.z-.62,.005),cz(vL.z+.3,.005)),cz(vL.z+1.02+max(0.,.6-vL.y)*.5,.005))*step(.33,vL.y)*yan;
        kapi=max(kapi,cz(vL.y-.33,.005)*yan*step(-1.,vL.z)*step(vL.z,.62));
        kapi=max(kapi,cz(ax-.7,.005)*step(.95,vL.z)*step(.7,vLn.y));kapi=max(kapi,cz(vL.z+1.84,.005)*step(.6,vLn.y));
        diffuseColor.rgb*=1.-kapi*.85;
        float kol=yan*max(ku(vL.zy,vec2(-.17,.79),vec2(.085,.014)),ku(vL.zy,vec2(-.92,.8),vec2(.085,.014)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),kol);metal=mix(metal,1.,kol);
        diffuseColor.rgb*=mix(1.,.72,smoothstep(.012,.0,abs(vL.y-.66-vL.z*.012))*yan);
        float alt=1.-smoothstep(.29,.3,vL.y);
        if(vL.z>1.86){
          float iz=ku(vec2(ax,vL.y),vec2(0.,.5),vec2(.42,.075)),far1=ku(vec2(ax,vL.y-(ax-.6)*.12),vec2(.66,.635),vec2(.16,.052)),alt2=ku(vec2(ax,vL.y),vec2(0.,.335),vec2(.6,.04));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.015)+vec3(.35)*step(.62,fract(vL.y*42.)),iz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),alt2);puruz=mix(puruz,.6,max(iz,alt2)*.6);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5),far1);float mer=exp(-pow(length(vec2((ax-.68)*1.1,vL.y-.64))*22.,2.));
          isi+=far1*vec3(1.,.93,.8)*(vF*(1.6+mer*16.)+.05);
          float pl=ku(vec2(vL.x,vL.y),vec2(0.,.41),vec2(.25,.052));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),pl);
          float ya=pl*step(.25,fract(vL.x*21.))*(1.-smoothstep(.028,.032,abs(vL.y-.41)))*step(abs(vL.x),.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03),ya);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.1,.6),pl*step(vL.x,-.215));
        }
        if(vL.z<-1.86){
          float st=ku(vec2(ax,vL.y),vec2(.66,.76),vec2(.17,.062)),ser=ku(vec2(ax,vL.y),vec2(0.,.79),vec2(.6,.012)),pl=ku(vec2(vL.x,vL.y),vec2(0.,.62),vec2(.25,.055));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.005,.005),max(st,ser));float hal=1.-smoothstep(.0,.03,abs(max(abs(ax-.66)-.12,abs(vL.y-.76)-.018)));
          isi+=(st*(.35+hal*2.4)+ser*1.2)*vec3(1.,.045,.02)*(vF*2.6+.04);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),pl);float ya=pl*step(.25,fract(vL.x*21.))*(1.-smoothstep(.03,.034,abs(vL.y-.62)))*step(abs(vL.x),.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03),ya);isi+=pl*vF*.18;
          float eg=ku(vec2(ax,vL.y),vec2(.5,.34),vec2(.09,.03));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),eg);
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018),alt);puruz=mix(puruz,.8,alt);kat*=1.-alt;
      }else if(vT<1.5){
        float ond=smoothstep(.35,.6,abs(vLn.z)),cam=1.-smoothstep(.35,.6,vK);cam*=1.-smoothstep(1.375,1.385,vL.y)*(1.-ond*0.);
        cam*=1.-(1.-smoothstep(.028,.036,abs(vL.z+.3)))*yan;cam*=1.-(1.-smoothstep(.03,.04,abs(vL.z+1.08+(vL.y-1.)*.35)))*yan;cam*=smoothstep(.925,.935,vL.y);
        vec3 ic=vec3(.012,.014,.018)+vec3(.05,.035,.02)*smoothstep(1.2,.95,vL.y)*step(.5,fract(vL.z*1.4+.2));
        float bp=(1.-smoothstep(.028,.036,abs(vL.z+.3)))*yan;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01),bp);
        diffuseColor.rgb=mix(diffuseColor.rgb,ic,cam);puruz=mix(puruz,.03,cam);metal=mix(metal,0.,cam);
      }
      float pul=fract(sin(dot(floor(vL.xyz*180.),vec3(12.9,78.2,37.7)))*43758.5);diffuseColor.rgb*=1.+(pul-.5)*.16*step(vT,.5);`,
    puruz: 'puruz', metal: 'metal', isima: 'isi', parlama: '1.25*kat'
  });
  const g = govde(), far = new Float32Array(N); for (let i = 0; i < giden; i++) far[i] = 1; g.setAttribute('far', new THREE.InstancedBufferAttribute(far, 1));
  const kas = new THREE.InstancedMesh(g, boya, N), tekM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 }); isikla(tekM, { parlama: '.25' });
  const tek = new THREE.InstancedMesh(teker(), tekM, N * 4); kas.frustumCulled = tek.frustumCulled = false; sahne.add(kas, tek);
  // altındaki temas gölgesi
  const gc = document.createElement('canvas'); gc.width = 64; gc.height = 128; const x = gc.getContext('2d'); x.filter = 'blur(7px)'; x.fillStyle = '#000'; x.fillRect(13, 14, 38, 100); const gt = new THREE.CanvasTexture(gc), gp = new THREE.PlaneGeometry(2.7, 5.3); gp.rotateX(-Math.PI / 2);
  const gol = new THREE.InstancedMesh(gp, new THREE.MeshBasicMaterial({ map: gt, color: '#000', transparent: true, depthWrite: false, opacity: .9 }), N); gol.frustumCulled = false; gol.renderOrder = 1; sahne.add(gol);
  const L = []; for (let i = 0; i < N; i++) { const g = i < giden, y = i % 2 ? 1 : -1; L.push({ g, y, x: g ? y * 1.75 : y * 4.02, z: 0, h: g ? 5.2 + (i % 2 ? 0 : 1) + (i >> 1) % 3 * .0 : 0, b: g ? (i >> 1) * 21 + R() * 9 : 0 }); kas.setColorAt(i, new THREE.Color(RENK[(i * 5 + (R() * 3 | 0)) % 8])); }
  const park = new Set(); for (const a of L) if (!a.g) { let s; do s = (R() * 24 | 0) * 2 + (a.y > 0 ? 1 : 0); while (park.has(s)); park.add(s); a.z = 2 - (s >> 1) * 7 - R() * .8; a.x += R() * .12; }
  const uni = { value: L.slice(0, giden).map(() => new THREE.Vector3()) };
  return { uni, adet: giden, kare(t) {
    L.forEach((a, i) => {
      if (a.g) { const m = (a.b + t * a.h) % 210; a.z = a.y < 0 ? 14 - m : -196 + m; uni.value[i].set(a.x, a.z, a.y); }
      D.position.set(a.x, a.g ? Math.sin(t * 7 + i) * .004 : 0, a.z); D.rotation.set(0, a.y > 0 ? 0 : Math.PI, 0); D.updateMatrix(); kas.setMatrixAt(i, D.matrix); D.position.y = .062; D.updateMatrix(); gol.setMatrixAt(i, D.matrix);
      const f = a.y > 0 ? 1 : -1; for (let k = 0; k < 4; k++) { D.position.set(a.x + (k & 1 ? .79 : -.79), .33, a.z + (k & 2 ? 1.34 : -1.34)); D.rotation.set(a.g ? f * t * a.h / .33 : 1, 0, 0); D.updateMatrix(); tek.setMatrixAt(i * 4 + k, D.matrix); }
    });
    kas.instanceMatrix.needsUpdate = tek.instanceMatrix.needsUpdate = gol.instanceMatrix.needsUpdate = true;
  } };
}
