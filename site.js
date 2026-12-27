// Kaydırma, kamera, geçişler ve arayüz
import * as THREE from 'three';
import { uzayKur, rastgele } from './disari.js';
import { sehirKur } from './sehir.js';
import { odaKur, DURAK, NOKTA } from './oda.js';
import { PORTRE } from './gorseller.js';
import { kutular } from './kutular.js';

const $ = s => document.querySelector(s), B = document.body, sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
const bolumler = [...document.querySelectorAll('main section')], ID = bolumler.map(b => b.dataset.id), SON = ID.length - 1;
const ODA = ID.indexOf('oda'), KESME1 = ODA - 1.4, KESME2 = ODA - .38; // uzay→şehir, şehir→oda
const sik = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), yum = x => { x = sik(x); return x * x * (3 - 2 * x); };
const ADIM = () => innerHeight * 1.15;

/* ---------- metin ve menüler ---------- */
let sira;
for (const h of document.querySelectorAll('main h1:not(.gizli),main h2')) {
  const m = h.textContent; sira = 0; h.setAttribute('aria-label', m); h.textContent = '';
  m.split(' ').forEach((k, i) => { if (i) h.append(' '); const s = document.createElement('span'); s.className = 's'; s.ariaHidden = 'true'; for (const c of k) { const e = document.createElement('span'); e.className = 'h'; e.style.setProperty('--n', sira++); e.textContent = c; s.append(e); } h.append(s); });
}
for (const p of document.querySelectorAll('main section>p:not(.posta,#kitap-not,#modul-not)')) { const k = p.textContent.split(' '); p.className += ' kel'; p.textContent = ''; k.forEach((w, i) => { const s = document.createElement('span'); s.style.setProperty('--n', i); s.textContent = w; p.append(i ? ' ' : '', s); }); }
document.querySelectorAll('.raf>*').forEach((l, i) => l.style.setProperty('--n', i));
document.querySelectorAll('.cip li').forEach((l, i) => l.style.setProperty('--n', i));
for (let i = 0; i < 60; i++) { const e = document.createElement('i'); e.style.setProperty('--n', i); $('#bolum60').append(e); }
const kodE = $('#kod code'), KOD = kodE.textContent, kodA = document.createElement('span'), kodI = document.createElement('i'), kodB = document.createElement('u'); kodA.textContent = KOD; kodE.replaceChildren(kodA, kodI, kodB);
const NOT = { C: 'Matematiksel analiz kodlarımı C ile yazıyorum.', Python: 'Python kütüphaneleriyle yaptığım web sitesine veri aktardım.', Java: 'Bildiğim kodlama dillerinden biri.', HTML: 'Web sitelerimin iskeletini HTML ile kuruyorum.', CSS: 'Web sitelerimin görünümünü CSS ile veriyorum.', JavaScript: 'Web sitelerime hareketi JavaScript ile katıyorum.', 'İngilizce': 'Bildiğim yabancı dillerden biri.', 'İspanyolca': 'Bildiğim yabancı dillerden biri.', 'Flemenkçe': 'Giriş seviyesinde biliyorum.' };
for (const b of bolumler) if (b.dataset.menu) for (const y of ['#ust', '#alt', '#noktalar']) {
  const id = b.dataset.id; if ((y !== '#ust' && (id === 'oda' || id === 'yolum')) || (y === '#noktalar' && !NOKTA[id])) continue;
  const a = document.createElement('a'), s = document.createElement('span'); a.href = '#' + id; s.textContent = b.dataset.menu; a.append(s); a.dataset.git = id; $(y).append(a);
}
$('#kart-foto').src = PORTRE;
const cizgi = $('.tam polyline'), adimlar = [...document.querySelectorAll('.tam li')];
function yildizlar() {
  const n = innerWidth < 861 && innerWidth <= innerHeight ? [[6, 14], [15, 27], [5, 40], [14, 53]] : [[9, 58], [32, 41], [54, 52], [78, 27]];
  const k = $('.tam'); cizgi.setAttribute('points', n.map(p => [p[0] * k.clientWidth / 100, p[1] * k.clientHeight / 100].join()).join(' ')); adimlar.forEach((l, i) => { l.style.left = n[i][0] + '%'; l.style.top = n[i][1] + '%'; });
}

/* ---------- WebGL ---------- */
let cizer;
try { cizer = new THREE.WebGLRenderer({ canvas: $('#sahne'), antialias: false, powerPreference: 'high-performance' }); } catch { B.className = 'duz'; }
if (cizer) baslat();

async function baslat() {
  const bekle = ms => new Promise(r => setTimeout(r, ms)), kareBekle = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
  let yuzde = 0, hedefY = 12; const say = () => { yuzde += (hedefY - yuzde) * .16; if (hedefY - yuzde < .6) yuzde = hedefY; $('#sayac').textContent = String(Math.round(yuzde)).padStart(3, '0'); $('#halka').style.strokeDashoffset = 1 - yuzde / 100; $('#kuyruklu').style.transform = `rotate(${yuzde * 3.6 - 90}deg)`; if (yuzde < 100) requestAnimationFrame(say); }; say();
  cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFSoftShadowMap; cizer.shadowMap.autoUpdate = false; cizer.info.autoReset = true;
  await Promise.race([document.fonts.load('700 200px Outfit', 'BORAN.'), bekle(2500)]); hedefY = 30; await kareBekle();
  const uzay = uzayKur(cizer); hedefY = 48; await kareBekle();
  const sehir = sehirKur(cizer); hedefY = 66; await kareBekle();
  const oda = odaKur(cizer, NOT); hedefY = 82; await kareBekle();
  const isim = isimKur();

  /* çizim zinciri: sahne → parlama → hareket bulanıklığı + ton */
  const hdr = { type: THREE.HalfFloatType }, ana = new THREE.WebGLRenderTarget(4, 4, { ...hdr, samples: innerWidth < 861 ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }), aoR = new THREE.WebGLRenderTarget(4, 4), p1 = new THREE.WebGLRenderTarget(4, 4, hdr), p2 = p1.clone();
  const tamS = new THREE.Scene(), tamK = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tamM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tamM.frustumCulled = false; tamS.add(tamM);
  const gecis = (u, f) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: f });
  const parlak = gecis({ d: null, yon: new THREE.Vector2(), esik: 0 }, `uniform sampler2D d;uniform vec2 yon;uniform float esik;varying vec2 u;vec3 al(vec2 q){vec3 c=min(texture2D(d,q).rgb,vec3(6.));return esik>0.?c*smoothstep(esik,esik+.7,max(c.r,max(c.g,c.b))):c;}
    void main(){vec3 c=al(u)*.2;c+=(al(u+yon)+al(u-yon))*.17;c+=(al(u+yon*2.)+al(u-yon*2.))*.12;c+=(al(u+yon*3.)+al(u-yon*3.))*.07;c+=(al(u+yon*4.4)+al(u-yon*4.4))*.04;gl_FragColor=vec4(c,1.);}`);
  // ortam gölgesi: köşelerde ve eşyaların dibinde biriken yumuşak karanlık, derinlikten hesaplanır
  const aoG = gecis({ z: null, pr: new THREE.Matrix4(), ip: new THREE.Matrix4(), b: new THREE.Vector2(), yc: .4 }, `uniform highp sampler2D z;uniform mat4 pr,ip;uniform vec2 b;uniform float yc;varying vec2 u;
    vec3 yer(vec2 q){vec4 p=ip*vec4(vec3(q,texture2D(z,q).r)*2.-1.,1.);return p.xyz/p.w;}
    void main(){float d0=texture2D(z,u).r;if(d0>.99999){gl_FragColor=vec4(1.);return;}vec3 p=yer(u);vec2 e=1./b;
      vec3 r=yer(u+vec2(e.x,0.))-p,l=p-yer(u-vec2(e.x,0.)),o=yer(u+vec2(0.,e.y))-p,a=p-yer(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(o.z)<abs(a.z)?o:a));
      vec2 h=mod(floor(gl_FragCoord.xy),4.);float f=fract((h.x+h.y*4.)*.618034),s=0.;float ek=yc*pr[1][1]*.5/-p.z;ek=min(ek,.16);
      for(int i=0;i<12;i++){float k=(float(i)+f)/12.,t=(float(i)+f)*2.39996;vec2 q=u+vec2(cos(t)*b.y/b.x,sin(t))*k*ek;vec3 v=yer(q)-p;float m=dot(v,v);s+=max(dot(v,n)-.012*-p.z*.25,0.)/(m+yc*yc*.02)*smoothstep(yc*yc,0.,m)*yc;}
      gl_FragColor=vec4(vec3(clamp(1.-s*.16,0.,1.)),1.);}`);
  const bitir = gecis({ ao: null, ag: 0, ab: new THREE.Vector2(), d: null, p: null, hiz: new THREE.Vector2(), zum: 0, guc: .8, t: 0 }, `uniform sampler2D d,p,ao;uniform float ag;uniform vec2 ab;uniform vec2 hiz;uniform float zum,guc,t;varying vec2 u;
    float r(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 v=hiz+(u-.5)*zum;vec3 c=vec3(0.);float j=r(u+fract(t));
      if(dot(v,v)<1e-6)c=texture2D(d,u).rgb;else{for(int i=0;i<10;i++)c+=texture2D(d,u+v*((float(i)+j)/10.-.5)).rgb;c/=10.;}
      if(ag>0.){float a=0.;for(int i=0;i<4;i++)a+=texture2D(ao,u+(vec2(float(i&1),float(i>>1))*2.-1.)*ab).r;a=pow(a*.25,ag);c*=mix(mix(vec3(a),vec3(1.),vec3(.12,.05,.02)*(1.-a)),vec3(1.),smoothstep(1.,2.4,max(c.r,c.g)));}
      c+=texture2D(p,u).rgb*guc;vec2 k=u-.5;c*=1.-dot(k,k)*.55;c+=(j-.5)*.012;
      gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`);
  bitir.toneMapped = true; cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.05;
  const tam = (m, hedef) => { tamM.material = m; cizer.setRenderTarget(hedef); cizer.render(tamS, tamK); };

  /* ---------- parçacıklardan isim ---------- */
  function isimKur() {
    const N = 32311, W = 1400, H = 340, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let p = 380; do { p -= 6; x.font = `700 ${p}px Outfit, "Avenir Next", sans-serif`; x.letterSpacing = -p * .035 + 'px'; } while (x.measureText('BORAN.').width > W * .95); x.fillText('BORAN.', W / 2, H / 2 + p * .04);
    const im = x.getImageData(0, 0, W, H).data, dolu = []; for (let i = 0; i < W * H; i++) if (im[i * 4 + 3] > 128) dolu.push(i);
    const R = rastgele(77), ad = new Float32Array(N * 3), gal = new Float32Array(N * 3), rs = new Float32Array(N * 3), g1 = () => (R() + R() + R() - 1.5) / 1.5;
    for (let i = 0; i < N; i++) {
      const q = dolu[R() * dolu.length | 0]; ad.set([((q % W) + R()) / W - .5, (.5 - ((q / W | 0) + R()) / H) * H / W, 0], i * 3);
      const r = Math.pow(R(), 1.7) * 1.25 + .004, kol = (i % 3) * 2.094, a = kol + Math.log(r + .06) * 2.3 + g1() * (.95 - r * .3); gal.set([r, a, g1() * .09 * Math.exp(-r * 1.6)], i * 3); rs.set([R(), R(), R()], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ad, 3)); g.setAttribute('gal', new THREE.BufferAttribute(gal, 3)); g.setAttribute('rs', new THREE.BufferAttribute(rs, 3));
    const u = { t: { value: 0 }, ac: { value: 0 }, form: { value: 0 }, dag: { value: 0 }, kati: { value: 0 }, gor: { value: 1 }, en: { value: 1 }, dpr: { value: 1 }, isik: { value: -1 }, d: { value: new THREE.CanvasTexture(c) } };
    const nokta = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 gal,rs;uniform float t,ac,form,dag,en,dpr,kati,gor;varying float al;varying vec3 rk;
      void main(){
        float r=gal.x*ac*2.1,a=gal.y+t*.22/(.25+gal.x)+(1.-ac)*5.;
        vec3 G=vec3(cos(a)*r,sin(a)*r,gal.z*2.4*ac);float e=1.12;G.yz=mat2(cos(e),sin(e),-sin(e),cos(e))*G.yz;float z=-.42;G.xy=mat2(cos(z),sin(z),-sin(z),cos(z))*G.xy;
        float f=clamp(form*1.55-rs.x*.55,0.,1.);f=f*f*(3.-2.*f);
        vec3 A=vec3(position.xy*en,0.);vec3 P=mix(G,A,f)+vec3(sin(rs.y*40.+t),cos(rs.z*40.+t),0.)*.05*f*(1.-f)*4.;
        // dağılma: soldan başlar, ortadan yarılıp iki yana ve kameraya doğru savrulur
        float b=clamp(dag*2.1-(position.x+.5)*.7-rs.x*.2,0.,1.4);float yan=P.x<.04*en?-1.:1.;
        vec2 yo=normalize(vec2(P.x-.04*en+yan*.12,P.y*1.7+(rs.y-.5)*1.1));
        P.xy+=yo*b*b*(1.2+rs.z*3.2);P.z+=b*b*(rs.x*3.1-.4);P.x+=yan*b*.2;
        vec4 m=modelViewMatrix*vec4(P,1.);gl_Position=projectionMatrix*m;
        gl_PointSize=dpr*(1.1+rs.y*1.3+b*1.6)*clamp(3./-m.z,.4,5.);
        al=gor*mix(mix(.55,.95,f),0.,smoothstep(.95,1.4,b))*mix(1.,step(.001,b),kati);
        rk=mix(vec3(1.,.93,.74),vec3(1.,.8,.45),rs.z);if(f<1.)rk=mix(rk,vec3(1.9,1.6,1.),exp(-gal.x*9.)*(1.-f));
      }`,
      fragmentShader: 'varying float al;varying vec3 rk;void main(){float d=length(gl_PointCoord-.5);if(d>.5||al<.004)discard;gl_FragColor=vec4(rk*1.25,al*smoothstep(.5,.2,d));}' })); nokta.frustumCulled = false;
    const katiM = new THREE.Mesh(new THREE.PlaneGeometry(1, H / W), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D d;uniform float kati,dag,gor,isik;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
      void main(){float a=texture2D(d,v).a;float x=dag*2.1-v.x*.7;float yok=step(h(floor(v*vec2(520.,130.)))*.2,x);float s=exp(-pow((v.x-isik)*5.,2.));gl_FragColor=vec4(vec3(1.02)+vec3(1.,.75,.4)*s*1.6,a*kati*(1.-yok*step(.0001,dag))*gor);}` }));
    const sahne = new THREE.Scene(); sahne.add(nokta, katiM); const kamera = new THREE.PerspectiveCamera(40, 1, .01, 30); kamera.position.z = 3;
    return { sahne, kamera, u, boyut() { const en = Math.min(2.184 * kamera.aspect * .88, 3.9); u.en.value = en; katiM.scale.set(en, en, 1); u.dpr.value = cizer.getPixelRatio(); } };
  }

  /* ---------- boyut ---------- */
  let gen, yuk, dar, dpr;
  function boyutla() {
    const y0 = B.classList.contains('basla') ? (scrollY / ADIM_) : 0; gen = innerWidth; yuk = innerHeight; dar = gen / yuk <= 1; ADIM_ = ADIM();
    dpr = Math.min(devicePixelRatio || 1, gen < 861 ? 1.6 : 1.5) * kalite; cizer.setPixelRatio(dpr); cizer.setSize(gen, yuk, false); const w = gen * dpr | 0, h = yuk * dpr | 0; ana.setSize(w, h); aoR.setSize(w >> 1, h >> 1); p1.setSize(w >> 2, h >> 2); p2.setSize(w >> 2, h >> 2);
    for (const s of [uzay, sehir, oda, isim]) { s.kamera.aspect = gen / yuk; s.kamera.updateProjectionMatrix(); }
    uzay.kamera.fov = dar ? 54 : 42; uzay.kamera.updateProjectionMatrix(); isim.boyut(); yildizlar();
    $('#bosluk').style.height = SON * ADIM_ + yuk * 1.2 + 'px'; if (y0) scrollTo(0, y0 * ADIM_);
  }
  let ADIM_ = ADIM(), kalite = 1, sonGen = innerWidth; boyutla();
  addEventListener('resize', () => { if (innerWidth === sonGen && gen < 861) return; sonGen = innerWidth; boyutla(); }); // mobil adres çubuğu zıplatmasın

  /* ---------- durum ---------- */
  let q = 0, aktif = -1, gun = 0, elle = false, T0 = 0, giris = 0, atla = false; const fare = { x: 0, y: 0, hx: 0, hy: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { fare.hx = e.clientX / gen * 2 - 1; fare.hy = 1 - e.clientY / yuk * 2; } });
  const P = new THREE.Vector3(), H = new THREE.Vector3(), kp = DURAK.giris.p.clone(), kh = DURAK.giris.h.clone(), v = new THREE.Vector3(), w = new THREE.Vector3(), vp = new THREE.Matrix4(), P2 = new THREE.Vector3(), ofs = { x: 0, y: 0 }, hiz = new THREE.Vector2(); let zum = 0, sonS = null, sonUz = 0;

  function git(id) {
    const i = ID.indexOf(id); if (i < 0) return; const once = q; scrollTo({ top: i * ADIM_, behavior: 'instant' }); bitirGiris();
    if (sakin || Math.abs(i - once) < 1.2) return;
    if (i >= ODA && once >= ODA - .3) { q = i; vinla(); return; } // odada kamera doğrudan uçar
    $('#perde').style.transition = 'opacity .35s'; $('#perde').style.background = i >= ODA ? '#ffb31a' : '#0a1030'; $('#perde').style.opacity = 1; perdeKilit = true;
    setTimeout(() => { q = i; if (i >= ODA) { kp.copy(DURAK.giris.p); kh.copy(DURAK.giris.h); } setTimeout(() => { perdeKilit = false; setTimeout(() => $('#perde').style.transition = '', 400); }, 120); }, 360);
  }
  let perdeKilit = false, dur = false;
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); git(a.hash.slice(1)); try { history.replaceState(null, '', a.hash); } catch {} });
  addEventListener('hashchange', () => git(location.hash.slice(1)));
  addEventListener('keydown', e => { const y = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!y || scrollY > SON * ADIM_ + 4 || (y > 0 && Math.round(q) >= SON)) return; e.preventDefault(); scrollTo({ top: sik(Math.round(scrollY / ADIM_) + y, 0, SON) * ADIM_, behavior: sakin ? 'instant' : 'smooth' }); });

  // lamba ipi
  const ip = $('#ip'); let ipZ;
  function cek(yeni) { gun = yeni; ip.setAttribute('aria-pressed', !!gun); ip.classList.add('cek'); clearTimeout(ipZ); ipZ = setTimeout(() => ip.classList.remove('cek'), 260); tik(); }
  ip.addEventListener('click', () => { elle = true; cek(gun ? 0 : 1); });

  // yetenekler: seçilen kitap raftan çıkar, kimse dokunmazsa kendisi gezer
  const kitapB = [...document.querySelectorAll('[data-kitap]')]; let kitapZ, kitapEl = false;
  function kitap(b) { kitapB.forEach(x => x.setAttribute('aria-pressed', x === b)); oda.kitapSec(b ? b.dataset.kitap : null); if (b) $('#kitap-not').textContent = NOT[b.dataset.kitap]; }
  kitapB.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.style.setProperty('--k', oda.kitapRenk(b.dataset.kitap)); b.addEventListener('click', () => { kitapEl = true; clearInterval(kitapZ); $('.raf').classList.remove('gezen'); kitap(b); vinla(.25); }); });
  function gez(ac) { clearInterval(kitapZ); $('.raf').classList.toggle('gezen', ac && !kitapEl && !sakin); if (!ac) return kitap(null); if (kitapEl || sakin) return; $('#kitap-not').setAttribute('aria-live', 'off'); let i = 0; const f = () => kitap(kitapB[i++ % 9]); kitapZ = setInterval(f, 7000); setTimeout(() => { if (!kitapEl && ID[aktif] === 'yetenekler') f(); }, 700); }
  // PitchLab: seçilen oyun dizüstünün ekranında canlanır
  const modB = [...document.querySelectorAll('.modul button')], MN = ['Gizli futbolcuyu ülke, kulüp, lig, mevki, yaş ve değer ipuçlarıyla 8 hakta bul.', 'Gelen oyuncuları ×1 ile ×6 arasındaki çarpanlara yerleştir, 2.500 gol barajını aş.', 'Sağdaki oyuncunun maç sayısı ya da piyasa değeri daha mı yüksek, daha mı düşük? Tahmin et.', 'Fotoğraf netleştikçe stadyumu, kulübü ya da oyuncuyu tanı.', 'Aktif ve emekli futbolcuları, kulüpleri ve ülkeleri ara, kariyerlerini incele.']; let modZ, modI = 0, modEl = false;
  function modul(i) { modI = i; modB.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#modul-not').textContent = MN[i]; oda.modul(i); }
  modB.forEach((b, i) => b.addEventListener('click', () => { modEl = true; clearInterval(modZ); $('.modul').classList.remove('gezen'); modul(i); vinla(.25); }));
  function modGez(ac) { clearInterval(modZ); const k = ac && !modEl && !sakin; $('.modul').classList.toggle('gezen', k); if (!ac) return; modul(modI); $('#modul-not').setAttribute('aria-live', k ? 'off' : 'polite'); if (k) modZ = setInterval(() => modul((modI + 1) % 5), 8000); }
  // ilgi alanının üstüne gelince odadaki eşyası büyür
  document.querySelectorAll('.cip li').forEach((l, i) => { l.addEventListener('pointerenter', () => oda.hikaye.ilgi = i); l.addEventListener('pointerleave', () => oda.hikaye.ilgi = -1); });
  document.querySelectorAll('.gezi').forEach((n, k) => n.querySelectorAll('a').forEach((a, i) => { a.classList.toggle('gecti', i <= k); if (i === k) a.setAttribute('aria-current', 'step'); }));
  // C kodu kendini yazar
  let kodZ; function yaz(ac) { clearInterval(kodZ); if (sakin) return; let i = ac ? 0 : KOD.length; const f = () => { kodA.textContent = KOD.slice(0, i); kodB.textContent = KOD.slice(i); if (i++ >= KOD.length) clearInterval(kodZ); }; f(); if (ac) setTimeout(() => { clearInterval(kodZ); if (ID[aktif] === 'analiz') kodZ = setInterval(f, 26); }, 1100); }

  // fareyle eşyaların üstüne gelme, dokununca tepki
  const isin = new THREE.Raycaster(), nk = new THREE.Vector2(), imlec = $('#imlec'); let ustunde = null, mx = -99, my = -99, ix = -99, iy = -99;
  const bul = (x, y) => { if (!B.classList.contains('hazir') || q < ODA - .2 || scrollY > SON * ADIM_ + 10) return null; nk.set(x / gen * 2 - 1, 1 - y / yuk * 2); isin.setFromCamera(nk, oda.kamera); let en = null, m = 99; for (const e of oda.esya) { const h = isin.intersectObject(e.m)[0]; if (h && h.distance < m) { m = h.distance; en = e; } } return en; };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; imlec.classList.add('var'); const a = e.target.closest('a,button'), n = a ? null : bul(mx, my); if (n !== ustunde) { ustunde = n; for (const k of oda.esya) k.ust = k === n; } B.classList.toggle('eldokun', !!n); imlec.classList.toggle('ust', !!(a || n)); });
  document.documentElement.addEventListener('pointerleave', () => imlec.classList.remove('var'));
  addEventListener('click', e => { if (e.target.closest('a,button,pre,#son')) return; const n = bul(e.clientX, e.clientY); if (!n) return; if (ID[aktif] === n.id || bolumler[aktif].dataset.grup === n.id) { if (n.id === 'pitchlab' && isin.intersectObject(oda.esya[3].m)[0]) modB[(modI + 1) % 5].click(); else if (n.id === 'yetenekler') { const ad = oda.kitapBul(isin), i = kitapB.findIndex(b => b.getAttribute('aria-pressed') === 'true'); (ad ? kitapB.find(b => b.dataset.kitap === ad) : kitapB[(i + 1) % 9]).click(); } else { oda.dokun(n.id); vinla(.3); } } else git(n.id); });

  // kaydırma durunca en yakın durağa yumuşakça otur
  let yon = 0, sonSc = scrollY, otur, parmak = false; const oturt = () => { clearTimeout(otur); otur = setTimeout(() => { const y = scrollY / ADIM_; if (parmak || sakin || giris === 1 || y > SON - .02) return; const f = y - Math.floor(y); if (f < .012 || f > .988) return; const h = yon > 0 ? (f > .1 ? Math.ceil(y) : Math.floor(y)) : (f < .9 ? Math.floor(y) : Math.ceil(y)); scrollTo({ top: h * ADIM_, behavior: 'smooth' }); }, 190); };
  addEventListener('scroll', () => { if (scrollY !== sonSc) yon = Math.sign(scrollY - sonSc); sonSc = scrollY; oturt(); }, { passive: true });
  addEventListener('touchstart', () => { parmak = true; }, { passive: true }); for (const o of ['touchend', 'touchcancel']) addEventListener(o, () => { parmak = false; oturt(); }, { passive: true });

  // ekran kartı bağlamı düşerse (telefonda arka planda olabilir) geri gelince yenile
  $('#sahne').addEventListener('webglcontextlost', e => { e.preventDefault(); dur = true; }); $('#sahne').addEventListener('webglcontextrestored', () => location.reload());

  // sayılar
  const say2 = b => b.querySelectorAll('[data-say]').forEach(e => { const n = +e.dataset.say, b = performance.now(); (function f() { const k = sakin ? 1 : sik((performance.now() - b) / 1500), y = 1 - (1 - k) ** 4; e.textContent = Math.round(n * y).toLocaleString('tr-TR'); if (k < 1) requestAnimationFrame(f); })(); });

  kutular(say2);

  // e-posta kopyalama
  const posta = $('.posta').textContent; for (const [s, y] of [['#kopyala', '#kopyala'], ['#kart-posta', '#kart-posta span']]) { const e = $(y), m = e.textContent; $(s).addEventListener('click', async () => { try { await navigator.clipboard.writeText(posta); e.textContent = 'Kopyalandı'; } catch { e.textContent = posta; } setTimeout(() => e.textContent = m, 2600); }); }
  $('#cevir').addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });

  /* ---------- ses: tamamı tarayıcıda üretilir ---------- */
  let ses, ana_, gurultu;
  $('#ses').addEventListener('click', () => {
    const b = $('#ses'); if (!ses) {
      try { ses = new AudioContext(); } catch { return; } ana_ = ses.createGain(); ana_.gain.value = 0; ana_.connect(ses.destination);
      gurultu = ses.createBuffer(1, ses.sampleRate * 4, ses.sampleRate); const d = gurultu.getChannelData(0); let k = 0; for (let i = 0; i < d.length; i++) { k = (k + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = k * 3.2; }
      const n = ses.createBufferSource(), f = ses.createBiquadFilter(), g = ses.createGain(); n.buffer = gurultu; n.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .22; n.connect(f).connect(g).connect(ana_); n.start();
      for (const [h, s] of [[110, .035], [164.8, .024], [220.6, .016]]) { const o = ses.createOscillator(), l = ses.createOscillator(), a = ses.createGain(), m = ses.createGain(); o.frequency.value = h; a.gain.value = s; l.frequency.value = .05 + h / 4000; m.gain.value = s * .6; l.connect(m).connect(a.gain); o.connect(a).connect(ana_); o.start(); l.start(); }
    }
    ses.resume(); const ac = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', ac); b.textContent = ac ? 'Ses açık' : 'Ses kapalı'; ana_.gain.setTargetAtTime(ac ? 1 : 0, ses.currentTime, .3);
  });
  function vinla(s = .5) { if (!ses) return; const n = ses.createBufferSource(), f = ses.createBiquadFilter(), g = ses.createGain(), t = ses.currentTime; n.buffer = gurultu; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(1500, t + .3); f.frequency.exponentialRampToValueAtTime(180, t + .9); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(s * 1.6, t + .25); g.gain.linearRampToValueAtTime(0, t + .95); n.connect(f).connect(g).connect(ana_); n.start(t, Math.random() * 2, 1); }
  function tik() { if (!ses) return; const o = ses.createOscillator(), g = ses.createGain(), t = ses.currentTime; o.type = 'square'; o.frequency.setValueAtTime(1700, t); o.frequency.exponentialRampToValueAtTime(240, t + .04); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g).connect(ana_); o.start(t); o.stop(t + .08); }

  /* ---------- giriş gösterisi ---------- */
  function bitirGiris() { if (giris === 2) return; giris = 2; Object.assign(isim.u.ac, { value: 1 }); isim.u.form.value = 1; isim.u.kati.value = 1; isim.u.isik.value = 2; uzay.parlaklik = 1; B.classList.add('basla'); }
  function girisKare(s) {
    const u = isim.u; u.ac.value = 1 - Math.pow(1 - sik(s / 1.5), 3); u.form.value = sik((s - 1.7) / 1.5); u.kati.value = yum((s - 3.2) / .45); u.isik.value = -.4 + (s - 3) * 1.5; uzay.parlaklik = yum((s - 3.5) / .9);
    if (s > 3.9) B.classList.add('basla'); if (s > 4.6) bitirGiris();
  }

  /* ---------- her kare ---------- */
  function durakKonum(id, cikis) {
    const d = DURAK[id], k = dar ? (d.genel ? 1.5 : 1.42) : gen / yuk < 1.35 ? 1.18 : 1; cikis.p.copy(d.p).sub(d.h).multiplyScalar(k).add(d.h); cikis.h.copy(d.h); cikis.x = dar ? 0 : d.genel || id === 'giris' ? 0 : -.2; cikis.y = dar ? (d.genel || id === 'giris' ? .02 : .2) : 0; return cikis;
  }
  const dA = { p: new THREE.Vector3(), h: new THREE.Vector3() }, dB = { p: new THREE.Vector3(), h: new THREE.Vector3() };

  function kare(t, dt) {
    if (giris === 1) girisKare(t - T0);
    const hq = sik(scrollY / ADIM_, 0, SON); if (giris === 1 && hq > .02) bitirGiris();
    q = sakin || atla ? hq : q + (hq - q) * (1 - Math.exp(-dt * 5)); if (Math.abs(hq - q) < 1e-4) q = hq;
    fare.x += (fare.hx - fare.x) * Math.min(1, dt * 3); fare.y += (fare.hy - fare.y) * Math.min(1, dt * 3);

    const i = q < .35 ? 0 : Math.round(q), bitti = scrollY > SON * ADIM_ + yuk * .5;
    if (i !== aktif && B.classList.contains('basla')) {
      if (aktif >= 0) vinla(); aktif = i; bolumler.forEach((b, k) => { b.classList.toggle('acik', k === i); b.inert = k !== i; });
      document.querySelectorAll('[data-git]').forEach(a => { const s = a.dataset.git === (bolumler[i].dataset.grup || ID[i]); a.classList.toggle('acik', s); if (s) { a.setAttribute('aria-current', 'true'); const n = a.parentNode; if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } else a.removeAttribute('aria-current'); });
      B.classList.toggle('odada', i === ODA); B.classList.toggle('bolumde', i > ODA); B.classList.toggle('giriste', i < ODA); say2(bolumler[i]); gez(ID[i] === 'yetenekler'); modGez(ID[i] === 'pitchlab'); yaz(ID[i] === 'analiz');
    }
    if (!elle && !gun && q > ODA + .22) cek(1);
    ix += (mx - ix) * Math.min(1, dt * 16); iy += (my - iy) * Math.min(1, dt * 16); imlec.style.translate = `${ix}px ${iy}px`;
    $('#yol').style.translate = `0 ${sik(scrollY / (document.documentElement.scrollHeight - yuk)) * (yuk * .4 - 34)}px`;
    const y = sik((q - .56) / .42); if (q < 2) { cizgi.style.strokeDashoffset = 1 - y; if (cizgi.points.numberOfItems) { const n = cizgi.getPointAtLength(cizgi.getTotalLength() * y), c = $('.tam circle'); c.setAttribute('cx', n.x); c.setAttribute('cy', n.y); c.style.opacity = y > 0 ? 1 : 0; } adimlar.forEach((l, k) => l.classList.toggle('var', y >= k / 3 - .01 && q > .55)); }
    if (scrollY > SON * ADIM_) { const kh = $('.konus').getBoundingClientRect(); if (kh.bottom > 0) { $('.konus h2').style.transform = `translateY(${-kh.top * .3}px)`; $('.konus').style.setProperty('--p', sakin ? 0 : kh.top / yuk); } const kv = $('.ip').getBoundingClientRect(); $('.ip').style.setProperty('--v', sik((sonY - scrollY) * .35, -14, 14) * .6 + Math.sin(t * 1.3) * 1.6 + 'deg'); if (kv.bottom < 0 && bitti) return; }
    sonY += (scrollY - sonY) * Math.min(1, dt * 5);
    if (bitti && $('.konus').getBoundingClientRect().top <= 0) return; // sahne tamamen örtülü

    /* hangi sahne */
    let s; if (q < KESME1) { s = uzay; uzay.kare(q * 3.6 / KESME1, t, fare, dar); } else if (q < KESME2) { s = sehir; sehir.kare((q - KESME1) / (KESME2 - KESME1), t, fare, dar); }
    else {
      s = oda; let a, b, k; if (q < ODA) { a = 'giris'; b = 'oda'; k = yum((q - KESME2) / (ODA - KESME2)); } else { const n = Math.min(SON - 1, Math.floor(q)); a = ID[n]; b = ID[n + 1]; k = yum((q - n - .2) / .6); }
      durakKonum(a, dA); durakKonum(b, dB); P.lerpVectors(dA.p, dB.p, k); H.lerpVectors(dA.h, dB.h, k); if (q > ODA) { const yay = Math.sin(k * Math.PI) * dA.h.distanceTo(dB.h) * .2; P.z += yay; P.y += yay * .25; }
      const r = sakin || atla ? 1 : 1 - Math.exp(-dt * 4.2); kp.lerp(P, r); kh.lerp(H, r); ofs.x += (dA.x + (dB.x - dA.x) * k - ofs.x) * r; ofs.y += (dA.y + (dB.y - dA.y) * k - ofs.y) * r;
      const c = oda.kamera, m = kp.distanceTo(kh) * .035; c.position.copy(kp); c.position.x += fare.x * m; c.position.y += fare.y * m * .6 + Math.sin(t * .5) * .012; c.lookAt(kh); c.setViewOffset(gen, yuk, ofs.x * gen, ofs.y * yuk, gen, yuk); c.updateMatrixWorld();
      oda.kare(t, atla ? 9 : dt, gun, ID[i]);
      if (i === ODA) document.querySelectorAll('#noktalar a').forEach(a => { v.copy(NOKTA[a.dataset.git]).project(c); a.style.transform = `translate(${(v.x + 1) / 2 * gen}px,${(1 - v.y) / 2 * yuk}px)`; });
    }

    /* perde: bulut ve sarı ışık patlaması */
    if (!perdeKilit) { const a = 1 - Math.abs(q - KESME1) / .2, b = 1 - Math.abs(q - KESME2) / .15, o = $('#perde').style; o.background = b > 0 ? 'radial-gradient(circle at 55% 50%,#fffbe0,#ffcf2e 38%,#ff9a0a)' : 'radial-gradient(circle,#dbe8ff,#86a8ff 60%,#4d6fe0)'; o.opacity = q < 1e-4 ? 0 : yum(Math.max(a, b) * 1.5); }

    /* ekran hızından hareket bulanıklığı */
    const c = s.kamera; c.updateMatrixWorld(); c.getWorldDirection(w); const uz = s === uzay ? .8 : s === sehir ? 22 : kp.distanceTo(kh); v.copy(c.position).addScaledVector(w, uz);
    if (sonS === s && !sakin && !atla) { w.copy(v).applyMatrix4(vp).sub(P2.copy(v).project(c)); const o = sik(.02 / Math.max(dt, .008), .4, 1.6) * .55; hiz.lerp(new THREE.Vector2(sik(-w.x * .5 * o, -.09, .09), sik(-w.y * .5 * o, -.09, .09)), .6); const il = w.copy(c.position).sub(sonP).dot(c.getWorldDirection(P)) / uz; zum += (sik(il * 1.1 * o, -.16, .16) - zum) * .5; } else { hiz.set(0, 0); zum = 0; }
    sonS = s; sonP.copy(c.position); vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);

    if (s === oda) oda.yansit(gen * dpr >> 1, yuk * dpr >> 1, kalite > .6);
    cizer.setRenderTarget(ana); cizer.setClearColor('#05071a'); cizer.clear(); if (s !== uzay || uzay.parlaklik > 0) cizer.render(s.sahne, c);
    const u = isim.u; u.t.value = t; u.dag.value = sik((q - .1) / .92); if (q < 1.05) { cizer.autoClear = false; if (uzay.parlaklik < 1) { kararti.opacity = 1 - uzay.parlaklik; cizer.render(kararS, tamK); } isim.kamera.position.x = fare.x * .05; isim.kamera.position.y = fare.y * .04; isim.kamera.lookAt(0, 0, 0); isim.kamera.setViewOffset(gen, yuk, 0, dar ? yuk * .13 : 0, gen, yuk); cizer.render(isim.sahne, isim.kamera); cizer.autoClear = true; }
    const aoA = s !== uzay && kalite > .6; if (aoA) { const a = aoG.uniforms; a.z.value = ana.depthTexture; a.pr.value.copy(c.projectionMatrix); a.ip.value.copy(c.projectionMatrixInverse); a.b.value.set(aoR.width, aoR.height); a.yc.value = s === oda ? .42 : 1.6; tam(aoG, aoR); bitir.uniforms.ao.value = aoR.texture; bitir.uniforms.ab.value.set(1 / aoR.width, 1 / aoR.height); } bitir.uniforms.ag.value = aoA ? 1.25 : 0;
    parlak.uniforms.d.value = ana.texture; parlak.uniforms.esik.value = s === oda ? 1.05 + gun * .3 : .72; parlak.uniforms.yon.value.set(1.5 / p1.width, 0); tam(parlak, p1); parlak.uniforms.d.value = p1.texture; parlak.uniforms.esik.value = 0; parlak.uniforms.yon.value.set(0, 1.5 / p1.height); tam(parlak, p2); parlak.uniforms.d.value = p2.texture; parlak.uniforms.yon.value.set(3.6 / p1.width, 0); tam(parlak, p1); parlak.uniforms.d.value = p1.texture; parlak.uniforms.yon.value.set(0, 3.6 / p1.height); tam(parlak, p2);
    const f = bitir.uniforms; f.d.value = ana.texture; f.p.value = p2.texture; f.hiz.value.copy(hiz); f.zum.value = zum; f.t.value = t % 10; f.guc.value = s === oda ? .55 : .8; tam(bitir, null);
  }
  let sonY = scrollY; const sonP = new THREE.Vector3(), kararti = new THREE.MeshBasicMaterial({ color: '#05071a', transparent: true, depthTest: false }), kararS = new THREE.Scene(); { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), kararti); m.position.z = -.5; kararS.add(m); }

  // sahneleri önceden derle ki geçişler takılmasın
  cizer.setRenderTarget(ana); for (const s of [uzay, sehir, oda]) { cizer.shadowMap.needsUpdate = true; if (s === oda) { oda.kare(0, 9, 1, 'oda'); cizer.compile(oda.sahne, oda.kamera); cizer.render(s.sahne, s.kamera); oda.kare(0, 9, 0, 'oda'); } else { s.kare(0, 0, fare, dar); cizer.render(s.sahne, s.kamera); } await kareBekle(); } cizer.setRenderTarget(null);
  hedefY = 100; while (yuzde < 100) await kareBekle();
  const ilk = ID.indexOf(location.hash.slice(1)), kaldi = scrollY / ADIM_;
  if (B.className === 'duz') return; B.classList.add('cok'); await bekle(sakin ? 0 : 480); B.classList.add('hazir'); T0 = performance.now() / 1000;
  if (sakin || ilk > 0 || kaldi > .05) { bitirGiris(); if (ilk > 0) scrollTo(0, ilk * ADIM_); q = sik(scrollY / ADIM_, 0, SON); } else giris = 1;

  let once = performance.now(), yavas = 0;
  function dongu(z) { if (dur) return; requestAnimationFrame(dongu); const ham = (z - once) / 1000, dt = sik(ham, .001, .06); once = z; kare(z / 1000, dt);
    // yavaş cihazda çözünürlüğü kademeli düşür
    if (giris === 2 && ham < .3) { yavas = ham > .029 ? yavas + 1 : Math.max(0, yavas - 1.5); if (yavas > 50 && kalite > .55) { kalite *= .8; yavas = 0; boyutla(); } } }
  requestAnimationFrame(dongu);
  window.oda3d = { sahneler: { uzay, sehir, oda }, cizer, adim(t, dt) { atla = false; kare(t, dt); atla = true; }, bilgi: () => { let n = 0; cizer.info.autoReset = false; cizer.info.reset(); cizer.setRenderTarget(ana); cizer.render(oda.sahne, oda.kamera); n = cizer.info.render.calls; cizer.info.autoReset = true; return [oda.once, n]; }, dur() { dur = true; }, ciz(sayfa, t, gir) { dur = true; if (gir != null) { giris = 1; T0 = 0; B.classList.remove('basla'); kare(gir, .016); return; } bitirGiris(); atla = true; scrollTo(0, sayfa * ADIM_); kare(t || 5, .016); kare(t || 5, .016); }, ID };
}
