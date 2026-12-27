// Uzay sahnesi ve ortak yardımcılar
import * as THREE from 'three';

export const tuval = (w, h, ciz) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  ciz(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};
export function rastgele(s) { return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5 | 0) >>> 0) / 4294967296; }

export const GURULTU = `
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;

/* ---------- UZAY: ışık damarlarının tek noktada toplandığı gece dünyası ---------- */
export function uzayKur(renderer) {
  const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#02040f');
  const kamera = new THREE.PerspectiveCamera(42, 1, .01, 100);
  // Dünyanın deseni bir kez dokuya pişirilir (yakın + uzak), her karede yalnızca iki doku okunur
  const MERKEZ = 'const vec3 M=vec3(0.,.11914,.99288);const vec3 E1=vec3(1.,0.,0.);const vec3 E2=vec3(0.,.99288,-.11914);';
  const pisir = (aci, boy) => {
    const rt = new THREE.WebGLRenderTarget(boy, boy, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4, depthBuffer: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, toneMapped: false, uniforms: { aci: { value: aci } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;uniform float aci;${GURULTU}${MERKEZ}
      void main(){float d=length(u)*aci;vec2 k=u/max(length(u),1e-5);vec3 p=M*cos(d)+(E1*k.x+E2*k.y)*sin(d);
        float kara=smoothstep(.42,.6,fbm(p*3.1+2.)),doku=fbm(p*14.);
        vec3 q=p*4.2+vec3(fbm(p*5.),fbm(p*5.+9.),fbm(p*5.+4.))*1.1;
        float r1=1.-abs(ns(q)*2.-1.),r2=1.-abs(ns(q*2.3+5.)*2.-1.),r3=1.-abs(ns(q*5.1+1.)*2.-1.);
        float damar=pow(r1,34.)*1.1+pow(r2,30.)*.65*smoothstep(.55,.9,r1)+pow(r3,22.)*.35*smoothstep(.6,.95,r2);
        float sehir=smoothstep(.84,.95,ns(p*430.))*smoothstep(.42,.75,fbm(p*9.+3.))*(.35+kara);
        gl_FragColor=vec4(kara*(.55+doku*.9)*.7,sqrt(damar/2.2),sehir*.7,.55*(.55+doku*.9));}` }));
    const s = new THREE.Scene(); s.add(m); m.frustumCulled = false; renderer.setRenderTarget(rt); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(null); m.material.dispose(); return rt.texture;
  };
  const boy = innerWidth < 861 ? 1280 : 2048;
  const u = { t: { value: 0 }, yakin: { value: 0 }, uz: { value: pisir(1.9, boy) }, yk: { value: pisir(.62, boy) } };
  const dunya = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float t,yakin;uniform sampler2D uz,yk;varying vec3 p,n,v;${MERKEZ}
    void main(){
      vec3 P=normalize(p);float d=acos(clamp(dot(P,M),-1.,1.));vec2 k=vec2(dot(P,E1),dot(P,E2));k/=max(length(k),1e-5);
      vec4 a=texture2D(uz,.5+k*min(d/1.9,1.)*.5),b=texture2D(yk,.5+k*min(d/.62,1.)*.5),x=mix(b,a,smoothstep(.45,.6,d));
      vec3 c=mix(vec3(.008,.02,.10)*x.a*1.8,vec3(.03,.075,.30)*x.a*1.8,clamp(x.r/max(x.a*1.27,.01),0.,1.));
      float damar=x.g*x.g*2.2,cekim=exp(-d*d*9.);
      // ışık merkezden dışarı atımlar halinde akar
      float atim=pow(.5+.5*sin(t*1.9-d*20.),6.);
      c+=vec3(.22,.55,1.)*damar*(.35+cekim*3.)*(.62+atim*.95);
      c+=vec3(.75,.93,1.)*damar*damar*cekim*(1.7+atim*1.8);
      c+=vec3(1.,.72,.36)*x.b*1.43*(1.1+cekim);
      c+=vec3(1.,.8,.45)*exp(-d*d*2600.)*(2.+3.*yakin)+vec3(1.,.55,.2)*exp(-d*d*160.)*.4;
      float kn=pow(1.-max(dot(n,v),0.),3.2);c+=vec3(.10,.30,1.)*kn*.95;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  sahne.add(dunya);
  sahne.add(new THREE.Mesh(new THREE.SphereGeometry(1.09, 64, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: `varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 n,v;void main(){float k=pow(clamp(-dot(n,v)*2.1,0.,1.),2.6);gl_FragColor=vec4(vec3(.14,.36,1.)*k*1.3,k);}` })));
  const R = rastgele(7), y = new Float32Array(2400 * 3);
  for (let i = 0; i < 2400; i++) {
    const a = R() * 6.283, z = R() * 2 - 1, r = Math.sqrt(1 - z * z);
    y.set([r * Math.cos(a) * 40, r * Math.sin(a) * 40, z * 40], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(y, 3));
  sahne.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#b9ccff', size: 1.6, sizeAttenuation: false })));

  // yanından geçilen bulutlar
  const bt = tuval(256, 256, (c, w) => {
    const r = rastgele(11);
    for (let i = 0; i < 46; i++) { const x = 128 + (r() - .5) * 130, y = 134 + (r() - .5) * 70, q = 22 + r() * 40, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(${150 + r() * 80},${190 + r() * 50},255,.2)`); g.addColorStop(1, 'rgba(120,170,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }
  });
  const bulutlar = [];
  for (let i = 0; i < 34; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, transparent: true, depthWrite: false, depthTest: false, opacity: 0, rotation: R() * 6 }));
    const a = R() * 6.283, q = .10 + R() * .2, z = 1.04 + (i / 34) * .22;
    s.position.set(Math.cos(a) * q * 1.5, .12 + Math.sin(a) * q, z); s.scale.setScalar(.14 + R() * .16); s.userData.z = z; sahne.add(s); bulutlar.push(s);
  }

  // kamera durakları: isim, yolum (ufuk), koda, ankara, bulutların içi
  const POZ = [[-.32, .02, 1.86], [0, 1.02, 1.42], [0, -.42, 1.62], [.02, .06, 1.36], [0, .12, 1.03]].map(v => new THREE.Vector3(...v));
  const HED = [[-.12, .3, .5], [0, 1.42, .2], [0, .2, .86], [0, .12, .9], [0, .12, .6]].map(v => new THREE.Vector3(...v));
  const EGIM = [.24, 0, 0, -.12, -.5], yum = x => x * x * (3 - 2 * x);
  return { sahne, kamera, parlaklik: 0, kare(q, t, fare, dar) {
    u.t.value = t; u.yakin.value = Math.max(0, q - 2);
    const son = 3.6, i = q < 3 ? Math.floor(q) : 3, y = i < 3 ? yum(q - i) : yum(Math.min(1, (q - 3) / (son - 3)));
    kamera.position.lerpVectors(POZ[i], POZ[i + 1], y);
    if (dar && q < 2.5) kamera.position.z += .55 * (1 - Math.abs(q - 1) * .3) * Math.min(1, 2.5 - q);
    kamera.position.x += fare.x * .03; kamera.position.y += fare.y * .02;
    kamera.lookAt(_v.lerpVectors(HED[i], HED[i + 1], y)); kamera.rotation.z += EGIM[i] + (EGIM[i + 1] - EGIM[i]) * y;
    dunya.rotation.y = q < 2 ? (2 - q) * -.16 + Math.sin(t * .1) * .02 * (2 - q) : 0;
    for (const s of bulutlar) { const m = kamera.position.z - s.position.z; s.material.opacity = (Math.min(.5, Math.max(0, q - 2.35) * .8) + Math.max(0, q - 3.1)) * Math.min(1, Math.max(0, m * 7)); s.material.rotation += .0004; }
  } };
}
const _v = new THREE.Vector3();
