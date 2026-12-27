// 3D oda: bütün eşyalar kodla çizilir
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { PORTRE, PITCHLAB } from './gorseller.js';
import { rastgele } from './disari.js';
import { kitapKur } from './kitap.js';
import { hikayeKur, cemberCiz } from './hikaye.js';
import { pitchCiz } from './pitch.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* Kamera durakları: p konum, h bakılan nokta */
export const DURAK = {
  giris: { p: V(.4, 2.5, 9.6), h: V(0, 2.1, -2) },
  oda: { p: V(0, 2.75, 6.7), h: V(0, 2.05, -2), genel: true },
  hakkimda: { p: V(.85, 3.22, 1.2), h: V(1.0, 3.3, -2.4) },
  matematik: { p: V(-2.35, 3.5, .75), h: V(-1.4, 3.6, -2.5) },
  rota: { p: V(-1.05, 1.25, 1.75), h: V(-1.33, .98, -1) },
  hedef: { p: V(1.35, 1.85, 4.15), h: V(-.05, 1.36, 1.75) },
  pitchlab: { p: V(.95, 2.3, .95), h: V(1.55, 1.92, -1.2) },
  analiz: { p: V(-1.05, 3.75, 1.0), h: V(-1.4, 3.6, -2.5) },
  oyun: { p: V(3.05, 1.95, .75), h: V(3.85, 1.72, -2.1) },
  yetenekler: { p: V(-3.3, 2.5, 1.15), h: V(-4.05, 2.35, -2.2) },
  iletisim: { p: V(-.55, 2.5, .75), h: V(-.85, 1.68, -1.0) }
};
/* Odadaki dokunulabilir noktalar */
export const NOKTA = {
  hakkimda: V(.95, 2.5, -2.4), pitchlab: V(.72, 2.12, -1.1), analiz: V(-1.4, 3.1, -2.4), oyun: V(3.85, 2.55, -1.6), yetenekler: V(-4.05, 2.6, -1.8), iletisim: V(-.85, 2.05, -.9)
};

const R = rastgele(41);
function doku(w, h, ciz, renk = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (renk) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function ahsap(a, b, tahta = 1) {
  const t = doku(1024, 512, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h);
    for (let k = 0; k < tahta; k++) {
      const y0 = k * h / tahta, H = h / tahta; c.save(); c.beginPath(); c.rect(0, y0, w, H); c.clip();
      c.globalAlpha = R() * .18; c.fillStyle = R() < .5 ? '#000' : '#fff'; c.fillRect(0, y0, w, H);
      for (let i = 0; i < 420 / Math.sqrt(tahta); i++) { c.globalAlpha = .04 + R() * .16; c.strokeStyle = R() < .7 ? b : '#fff2d8'; c.lineWidth = .5 + R() * 2.2; const y = y0 + R() * H, x = R() * w - 200, L = 120 + R() * 700; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + L * .3, y + R() * 6 - 3, x + L * .6, y + R() * 8 - 4, x + L, y + R() * 4 - 2); c.stroke(); }
      if (tahta > 1) { c.globalAlpha = .7; c.fillStyle = '#0a0506'; c.fillRect(0, y0, w, 2.5); const x = R() * w; c.fillRect(x, y0, 2.5, H); }
      c.restore();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const mat = (color, o = {}) => new THREE[o.clearcoat ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({ color, roughness: .6, ...o });
// kabartma dokusu: kumaş örgüsü ve sıva pütürü
const kabart = (w, f, tx, ty) => { const t = doku(w, w, c => { const im = c.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const v = f(x, y), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tx, ty); return t; };

export function odaKur(renderer, notlar) {
  const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#0a0f33');
  const kamera = new THREE.PerspectiveCamera(46, 1, .05, 60);
  const pm = new THREE.PMREMGenerator(renderer); sahne.environment = pm.fromScene(new RoomEnvironment(), .04).texture;

  const ekle = (geo, m, x = 0, y = 0, z = 0, ust = sahne, golge = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = golge; (ust || sahne).add(o); return o; };
  const kutu = (w, h, d, m, x, y, z, ust, r = .015) => ekle(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z, ust);
  const sil = (a, b, h, m, x, y, z, ust, n = 32) => ekle(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z, ust);
  const grup = (x, y, z, ry = 0, ust = sahne) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; ust.add(g); return g; };
  const boru = (nokta, r, m, ust) => ekle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nokta), 40, r, 10), m, 0, 0, 0, ust);

  /* kabuk */
  const mese = mat('#fff', { map: ahsap('#c98a4b', '#7a4418'), roughness: .42, clearcoat: .35, clearcoatRoughness: .3 }); mese.bumpMap = mese.map; mese.bumpScale = 1.1;
  const ceviz = mat('#fff', { map: ahsap('#6e3f22', '#2c140a'), roughness: .5 }); ceviz.bumpMap = ceviz.map; ceviz.bumpScale = 1.1;
  const zeminT = ahsap('#7c4a2a', '#30160a', 6); zeminT.repeat.set(2.4, 2.4);
  const siva = doku(512, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() < .5 ? '0,0,50' : '255,255,255'},${R() * .035})`; const q = 1 + R() * 2.4; c.fillRect(R() * w, R() * h, q, q); } });
  siva.wrapS = siva.wrapT = THREE.RepeatWrapping; siva.repeat.set(3, 2);
  const G0 = new Float32Array(66049).map(() => R()), pt = (x, y, k) => { x /= k; y /= k; const i = x | 0, j = y | 0, f = x - i, g = y - j, p = 256 / k, a = (u, v) => G0[(v % p) * 257 + u % p]; return (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - g) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * g; };
  const duvarM = mat('#2443b8', { map: siva, roughness: .82, bumpMap: kabart(256, (x, y) => 90 + pt(x, y, 8) * 70 + pt(x, y, 2) * 60, 5, 3.4), bumpScale: 1.6 }), kumasB = kabart(256, (x, y) => { const u = (x >> 3) + (y >> 3) & 1, a = Math.sin(((u ? x : y) & 7) / 7 * Math.PI), b = Math.sin(((u ? y : x) & 7) / 7 * Math.PI * .5 + .8); return 60 + a * 120 * b + R() * 30; }, 5, 5);
  const zemin = ekle(new THREE.PlaneGeometry(14, 14), mat('#fff', { map: zeminT, roughness: .4, bumpMap: zeminT, bumpScale: 1.4 }), 0, 0, 3); zemin.rotation.x = -Math.PI / 2;
  ekle(new THREE.PlaneGeometry(11, 7.4), duvarM, 0, 3.7, -2.6);
  const sol = ekle(new THREE.PlaneGeometry(14, 7.4), duvarM, -5.4, 3.7, 4); sol.rotation.y = Math.PI / 2;
  const sag = ekle(new THREE.PlaneGeometry(14, 7.4), duvarM, 5.4, 3.7, 4); sag.rotation.y = -Math.PI / 2;
  kutu(11, .22, .06, mat('#e9e2d2'), 0, .11, -2.57);
  // güneşin girdiği pencere: yalnızca gölgesi görünür
  const gm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), gobo = new THREE.Group(); sahne.add(gobo);
  for (const [w, h, x, y] of [[30, 9, 0, 9.3], [30, 6, 0, -1.1], [12, 12, -9.4, 4], [12, 12, 9.4, 4], [.16, 5, -1.1, 3.4], [.16, 5, 1.1, 3.4], [7, .16, 0, 3.6]]) { const o = ekle(new THREE.BoxGeometry(w, h, .05), gm, x, y, 7.6, gobo); o.receiveShadow = false; }
  gobo.position.set(3.4, 1.5, 0);

  /* halı */
  const hali = ekle(new THREE.CircleGeometry(2.6, 64), mat('#fff', { roughness: 1, map: doku(1024, 1024, (c, w) => { const k = ['#e24a33', '#f3b43c', '#2f5fd0', '#f4ead6', '#d33a63', '#2a9d8f']; let x = 0, i = 0; while (x < w) { const g = 24 + R() * 60; c.fillStyle = k[i++ % 6]; c.fillRect(x, 0, g, w); x += g; } for (let j = 0; j < 9000; j++) { c.fillStyle = `rgba(0,0,0,${R() * .14})`; c.fillRect(R() * w, R() * w, 1.5, 7); } }) }), 0, .012, 1.5);
  hali.rotation.set(-Math.PI / 2, 0, .5); hali.castShadow = false;
  { const n = innerWidth < 861 ? 8 : 14, m = new THREE.MeshStandardMaterial({ map: hali.material.map, roughness: 1 }), y = new THREE.InstancedMesh(hali.geometry, m, n), D = new THREE.Object3D();
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vT;varying float vY;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvT=position.xy;vY=float(gl_InstanceID)/${n - 1}.;`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vT;varying float vY;float hk(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}').replace('#include <color_fragment>', `#include <color_fragment>
      vec2 g=vT*62.+vec2(sin(vT.y*7.),cos(vT.x*6.))*vY*.5,c=floor(g);float h=hk(c);if(length(fract(g)-.5-(vec2(hk(c+3.),hk(c+8.))-.5)*.3)>.56*(1.-vY*.65)||h<vY*.9)discard;diffuseColor.rgb*=.42+vY*.72+h*.12;`); };
    for (let i = 0; i < n; i++) { D.position.set(0, 0, i / (n - 1) * .055); D.scale.setScalar(1 + .012 * i / n); D.updateMatrix(); y.setMatrixAt(i, D.matrix); } y.receiveShadow = true; y.position.copy(hali.position); y.rotation.copy(hali.rotation); sahne.add(y); }

  /* masa */
  kutu(4.9, .1, 1.7, mese, .2, 1.5, -1.25, sahne, .02);
  for (const [x, z] of [[-2.1, -.55], [2.5, -.55], [-2.1, -1.95], [2.5, -1.95]]) kutu(.12, 1.45, .12, ceviz, x, .725, z);
  kutu(1.15, 1.2, 1.35, ceviz, 1.75, .85, -1.25);
  for (let i = 0; i < 3; i++) { kutu(1.02, .33, .04, mese, 1.75, 1.22 - i * .38, -.56); sil(.03, .03, .05, mat('#e8c070', { metalness: .9, roughness: .3 }), 1.75, 1.22 - i * .38, -.52).rotation.x = Math.PI / 2; }

  /* çalışma lambası */
  const sari = mat('#ffc21f', { roughness: .3, clearcoat: 1, clearcoatRoughness: .08 }), krom = mat('#d8dde8', { metalness: 1, roughness: .25 });
  const L = grup(-1.85, 1.55, -1.55); sil(.24, .26, .06, sari, 0, .03, 0, L);
  const kol = (a, b) => { const d = b.clone().sub(a), o = sil(.018, .018, d.length(), krom, 0, 0, 0, L); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  const a0 = V(0, .06, 0), a1 = V(-.32, .72, 0), a2 = V(.22, 1.32, .08); kol(a0, a1); kol(a1, a2);
  ekle(new THREE.SphereGeometry(.045, 16, 12), sari, a1.x, a1.y, a1.z, L);
  const bas = new THREE.Group(); bas.position.copy(a2); bas.rotation.z = .62; bas.rotation.x = -.18; L.add(bas);
  ekle(new THREE.LatheGeometry([[.05, .1], [.08, .06], [.13, -.02], [.27, -.3]].map(p => new THREE.Vector2(...p)), 40), mat('#ffc21f', { roughness: .3, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .08 }), 0, 0, 0, bas);
  const ampulM = new THREE.MeshBasicMaterial({ color: '#fff' }); const ampul = ekle(new THREE.SphereGeometry(.085, 20, 14), ampulM, 0, -.16, 0, bas, false);
  const spot = new THREE.SpotLight('#ffb05a', 0, 14, .92, .55, 1.7); spot.position.set(-1.55, 2.72, -1.45); spot.target.position.set(-.35, 1.5, -1.05); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0006; spot.shadow.normalBias = .02; spot.shadow.camera.near = .35; sahne.add(spot, spot.target);
  const duvarIsik = new THREE.SpotLight('#ffc98a', 0, 9, .62, .9, 1.4); duvarIsik.position.set(-1.45, 2.5, -1.2); duvarIsik.target.position.set(.55, 3.6, -2.6); sahne.add(duvarIsik, duvarIsik.target);
  const koni = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.35, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { g: { value: 1 } }, vertexShader: 'varying float y,k;void main(){y=uv.y;vec3 n=normalize(normalMatrix*normal),e=normalize((modelViewMatrix*vec4(position,1.)).xyz);k=abs(dot(n,e));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y,k;uniform float g;void main(){gl_FragColor=vec4(vec3(1.,.66,.3)*pow(y,1.6)*smoothstep(0.,.75,k)*.3*g,1.);}' }));
  koni.position.set(-1.12, 2.12, -1.28); koni.rotation.z = .5; sahne.add(koni);

  /* portre çerçevesi */
  const yuk = new THREE.TextureLoader(), foto = src => { const t = yuk.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const C = grup(.95, 3.32, -2.54);
  for (const [w, h, x, y] of [[1.28, .1, 0, .77], [1.28, .1, 0, -.77], [.1, 1.64, -.6, 0], [.1, 1.64, .6, 0]]) kutu(w, h, .09, mese, x, y, 0, C);
  ekle(new THREE.PlaneGeometry(1.12, 1.456), mat('#fff', { map: foto(PORTRE), roughness: .5 }), 0, 0, 0, C);

  /* kara tahta: serinin kısmi toplamları canlı çizilir */
  const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 600; const tx = tc.getContext('2d'), tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
  const T = grup(-1.4, 3.62, -2.55); ekle(new THREE.PlaneGeometry(2.4, 1.406), mat('#fff', { map: tt, roughness: .95 }), 0, 0, .01, T);
  for (const [w, h, x, y] of [[2.56, .09, 0, .74], [2.56, .09, 0, -.74], [.09, 1.56, -1.24, 0], [.09, 1.56, 1.24, 0]]) kutu(w, h, .08, ceviz, x, y, 0, T);
  kutu(2.2, .035, .14, ceviz, 0, -.8, .06, T); for (const [x, k] of [[-.6, '#fff'], [-.45, '#ffd45e'], [.3, '#8fd0ff']]) { const s = sil(.018, .018, .13, mat(k), x, -.765, .08, T); s.rotation.z = 1.57; }
  const tahta = t => {
    tx.fillStyle = '#143a33'; tx.fillRect(0, 0, 1024, 600);
    const r = rastgele(9); for (let i = 0; i < 60; i++) { tx.fillStyle = `rgba(255,255,255,${r() * .022})`; tx.beginPath(); tx.ellipse(r() * 1024, r() * 600, 60 + r() * 160, 12 + r() * 40, r(), 0, 7); tx.fill(); }
    const n = [1, 2, 4, 9, 24][Math.floor(t / 1.6) % 5], w = Math.min(1, (t % 1.6) / 1.1);
    tx.strokeStyle = '#ffffff70'; tx.lineWidth = 2; tx.beginPath(); tx.moveTo(60, 390); tx.lineTo(970, 390); tx.moveTo(90, 230); tx.lineTo(90, 550); tx.stroke();
    tx.strokeStyle = '#ffd45e'; tx.lineWidth = 6; tx.lineJoin = 'round'; tx.beginPath();
    for (let x = 0; x <= 860 * w; x += 3) { let y = 0; const a = x / 860 * Math.PI * 4; for (let k = 0; k < n; k++) y += Math.sin((2 * k + 1) * a) / (2 * k + 1); tx.lineTo(90 + x, 390 - y * 130); } tx.stroke();
    tx.fillStyle = '#fff'; tx.font = '500 58px Outfit, sans-serif'; tx.fillText('f(x) = Σ sin((2k+1)x) / (2k+1)', 64, 110);
    tx.fillStyle = '#9fdcff'; tx.font = '500 42px Outfit, sans-serif'; tx.fillText(`k = 0 … ${n - 1}`, 68, 182);
    tt.needsUpdate = true;
  }; tahta(6);

  /* futbol topu */
  const F = grup(.72, 1.55, -1.12);
  sil(.16, .2, .07, mat('#e8c070', { metalness: .9, roughness: .3 }), 0, .035, 0, F);
  const g5 = (1 + Math.sqrt(5)) / 2, k5 = [], k6 = [];
  for (const a of [-1, 1]) for (const b of [-g5, g5]) k5.push(V(0, a, b).normalize(), V(a, b, 0).normalize(), V(b, 0, a).normalize());
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (k5[i].dot(k5[j]) > .4 && k5[j].dot(k5[k]) > .4 && k5[i].dot(k5[k]) > .4) k6.push(k5[i].clone().add(k5[j]).add(k5[k]).normalize());
  const topDoku = doku(1024, 512, (c, w, h) => {
    const im = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const th = y / h * Math.PI, f = x / w * Math.PI * 2, X = -Math.cos(f) * Math.sin(th), Y = Math.cos(th), Z = Math.sin(f) * Math.sin(th); let a = -9, b = -9, s = 0;
      for (const p of k5) { const d = (p.x * X + p.y * Y + p.z * Z) * .978; if (d > a) { b = a; a = d; s = 1; } else if (d > b) b = d; }
      for (const p of k6) { const d = p.x * X + p.y * Y + p.z * Z; if (d > a) { b = a; a = d; s = 0; } else if (d > b) b = d; }
      const dk = a - b < .011, v = dk ? 60 : s ? 26 : 246, i = (y * w + x) * 4; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = s ? v + 14 : v; im.data[i + 3] = 255;
    } c.putImageData(im, 0, 0);
  });
  const top = ekle(new THREE.SphereGeometry(.27, 64, 48), mat('#fff', { map: topDoku, bumpMap: topDoku, bumpScale: 2, roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), 0, .32, 0, F);

  /* dizüstü: PitchLab ekranı */
  const B = grup(1.72, 1.55, -1.22, -.32), alu = mat('#dfe3ea', { metalness: .6, roughness: .35 });
  kutu(1.06, .035, .72, alu, 0, .02, 0, B); ekle(new THREE.PlaneGeometry(.94, .34), mat('#1b2030'), 0, .0385, -.1, B).rotation.x = -Math.PI / 2;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 13; x++) kutu(.06, .012, .066, mat('#39405a'), -.426 + x * .071, .042, -.225 + y * .08, B, .004);
  const kapak = new THREE.Group(); kapak.position.set(0, .035, -.36); kapak.rotation.x = -.2; B.add(kapak); kutu(1.06, .74, .03, alu, 0, .37, 0, kapak);
  const pc_ = document.createElement('canvas'); pc_.width = 1024; pc_.height = 696; const px = pc_.getContext('2d'), pT = new THREE.CanvasTexture(pc_); pT.colorSpace = THREE.SRGBColorSpace; pT.anisotropy = 8; let mod = 0, modT = 0, sonP = 0; const ekranF = foto(PITCHLAB), ekranM = new THREE.MeshBasicMaterial({ map: ekranF, color: '#fff' }); ekle(new THREE.PlaneGeometry(1.0, .68), ekranM, 0, .375, .0165, kapak, false);

  /* defter, kalem, kupa */
  const D = grup(-.02, 1.55, -.72, .22); kutu(.62, .06, .82, mat('#c22a5c', { roughness: .5 }), 0, .035, 0, D); kutu(.58, .045, .79, mat('#fff8e8'), .012, .036, .004, D);
  const kal = sil(.016, .016, .5, mat('#ffc21f'), .1, .085, .05, D); kal.rotation.set(1.57, 0, .6);
  const K = grup(-.32, 1.55, -1.62); ekle(new THREE.LatheGeometry([[0, 0], [.1, 0], [.11, .02], [.11, .25], [.095, .25], [.09, .05], [0, .05]].map(p => new THREE.Vector2(...p)), 32), mat('#f4f1ea', { side: THREE.DoubleSide, roughness: .3 }), 0, 0, 0, K);
  ekle(new THREE.TorusGeometry(.07, .015, 10, 24), mat('#f4f1ea', { roughness: .3 }), .13, .13, 0, K); const kah = sil(.093, .093, .01, mat('#2a1208', { roughness: .2 }), 0, .2, 0, K);

  /* kırmızı çevirmeli telefon */
  const P = grup(-.85, 1.55, -.98, .28), kir = mat('#a50b14', { roughness: .32, clearcoat: 1, clearcoatRoughness: .05 }), siy = mat('#17151c', { roughness: .3 });
  const pf = new THREE.Shape(); pf.moveTo(-.3, 0); pf.lineTo(.3, 0); pf.lineTo(.27, .1); pf.quadraticCurveTo(.02, .16, -.06, .31); pf.lineTo(-.2, .31); pf.quadraticCurveTo(-.27, .16, -.3, 0);
  const govde = ekle(new THREE.ExtrudeGeometry(pf, { depth: .5, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4 }), kir, .25, .02, 0, P); govde.rotation.y = -Math.PI / 2;
  const kad = new THREE.Group(); kad.position.set(0, .2, .12); kad.rotation.x = .86; P.add(kad);
  sil(.16, .17, .03, krom, 0, .01, 0, kad); sil(.075, .075, .045, mat('#e9dcc0', { roughness: .8 }), 0, .012, 0, kad); for (let i = 0; i < 10; i++) { const a = i * .53 + .4; sil(.022, .022, .036, siy, Math.cos(a) * .118, .012, Math.sin(a) * .118, kad, 16); }
  const ahize = grup(0, .4, -.12, 0, P); boru([V(-.3, 0, 0), V(-.2, .07, 0), V(0, .09, 0), V(.2, .07, 0), V(.3, 0, 0)], .038, kir, ahize); for (const x of [-.3, .3]) sil(.085, .065, .09, kir, x, -.03, 0, ahize);
  boru([V(-.27, .06, -.1), V(-.42, .03, .05), V(-.4, .02, .25), V(-.3, .02, .3)], .013, siy, P);

  /* kitaplık: sırtlarda yetenekler */
  const kitap = {}, S = grup(-4.05, 0, -2.25); for (const x of [-1, 1]) kutu(.08, 4.5, .62, ceviz, x, 2.25, 0, S); kutu(2, 4.5, .03, ceviz, 0, 2.25, -.3, S);
  const raf = [.1, .95, 1.75, 2.55, 3.35, 4.42]; for (const y of raf) kutu(1.94, .06, .6, ceviz, 0, y, 0, S);
  const renk = ['#e0453a', '#f2b632', '#2f6fe0', '#1f9d7a', '#f1e7d3', '#8a3fb0', '#e8743b', '#1f2f66', '#d23c74', '#7cc4e8'], ad = { 2: ['HTML', 'CSS', 'JavaScript', 'İngilizce'], 3: ['C', 'Python', 'Java', 'İspanyolca', 'Flemenkçe'] };
  const KR = { C: '#2f6fe0', Python: '#f2b632', Java: '#e0453a', HTML: '#e8743b', CSS: '#8a3fb0', JavaScript: '#1f9d7a', 'İngilizce': '#1f2f66', 'İspanyolca': '#d23c74', 'Flemenkçe': '#7cc4e8' };
  for (let r = 0; r < 5; r++) {
    let x = -.93, i = 0; const adlar = [...(ad[r] || [])];
    while (x < .86) {
      const adi = adlar.length && i % 2 === 1 ? adlar.shift() : null, w = adi ? .17 : .06 + R() * .09, h = adi ? .64 : .42 + R() * .22; if (x + w > .94) break;
      if (!adi && !adlar.length && R() < .1) { x += .16; continue; }
      const rs = renk[R() * 10 | 0], kr = adi ? KR[adi] : rs, m = mat(kr, { roughness: .7 }), o = kutu(w - .008, h, .4, m, x + w / 2, raf[r] + .03 + h / 2, .06 + R() * .04, S, .008);
      if (adi) { const t = doku(128, 480, (c, W, H) => { c.fillStyle = kr; c.fillRect(0, 0, W, H); c.fillStyle = ['#f1e7d3', '#f2b632', '#7cc4e8'].includes(kr) ? '#101430' : '#fff'; c.fillRect(0, 26, W, 6); c.fillRect(0, H - 32, W, 6); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.font = `600 ${adi.length > 8 ? 74 : 84}px Outfit, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(adi, 0, 4); }); ekle(new THREE.PlaneGeometry(w - .014, h - .02), mat('#fff', { map: t, roughness: .7 }), 0, 0, .2015, o); o.position.z = .11; kitap[adi] = o; o.userData.renk = kr; }
      x += w; i++;
    }
  }

  /* tüplü televizyon ve oyun kolu */
  const Q = grup(3.85, 0, -2.0); kutu(2, 1.05, .8, mese, 0, .55, 0, Q); for (const x of [-.5, .5]) { kutu(.92, .8, .03, ceviz, x, .56, .4, Q); sil(.03, .03, .05, krom, x * .3, .56, .44, Q).rotation.x = 1.57; }
  const TV = grup(0, 1.08, 0, -.12, Q); kutu(1.5, 1.12, .72, mat('#e8632c', { roughness: .4, clearcoat: .8, clearcoatRoughness: .12 }), 0, .62, 0, TV, .09); kutu(1.08, .86, .06, mat('#1a1420'), -.14, .63, .35, TV, .05); for (const y of [.88, .66]) { const o = sil(.07, .08, .06, mat('#fff3dc'), .56, y, .37, TV); o.rotation.x = 1.57; } for (let i = 0; i < 5; i++) kutu(.18, .016, .02, mat('#5e1c0c'), .56, .32 + i * .045, .365, TV, .004);
  for (const s of [-1, 1]) { const o = sil(.012, .012, .85, krom, s * .22, 1.52, -.1, TV); o.rotation.z = -s * .5; } ekle(new THREE.SphereGeometry(.12, 24, 12, 0, 7, 0, 1.57), siy, 0, 1.17, -.1, TV);
  let kanal = 0; const vc = document.createElement('canvas'); vc.width = 512; vc.height = 400; const vx = vc.getContext('2d'), vt = new THREE.CanvasTexture(vc); vt.colorSpace = THREE.SRGBColorSpace;
  ekle(new THREE.PlaneGeometry(.98, .765), new THREE.MeshBasicMaterial({ map: vt }), -.14, .63, .383, TV, false);
  const oyuncu = (x, y, s, k, a) => { vx.fillStyle = k; vx.fillRect(x, y - 13 * s, 8 * s, 8 * s); vx.fillStyle = '#ffd9b0'; vx.fillRect(x + s, y - 20 * s, 6 * s, 7 * s); vx.fillStyle = '#2a1430'; vx.fillRect(x + s, y - 22 * s, 6 * s, 3 * s); vx.fillRect(x + s + (a ? 0 : s), y - 5 * s, 2 * s, 5 * s); vx.fillRect(x + 5 * s - (a ? 0 : s), y - 5 * s, 2 * s, 5 * s); };
  const tv = t => {
    if (kanal % 3 === 1) { for (let y = 0; y < 400; y += 8) for (let x = 0; x < 512; x += 8) { const g = Math.random() * 230 | 0; vx.fillStyle = `rgb(${g},${g},${g})`; vx.fillRect(x, y, 8, 8); } vt.needsUpdate = true; return; }
    if (kanal % 3 === 2) { ['#f1e7d3', '#f2b632', '#38c8ff', '#1f9d7a', '#d23c74', '#e0453a', '#2f6fe0'].forEach((k, i) => { vx.fillStyle = k; vx.fillRect(i * 74, 0, 74, 400); }); vx.fillStyle = '#101430'; vx.fillRect(96, 150, 320, 100); vx.fillStyle = '#fff'; vx.font = '700 44px Outfit, sans-serif'; vx.fillText('Oyun yakında', 122, 216); vt.needsUpdate = true; return; }
    const g = vx.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#35208a'); g.addColorStop(.7, '#ff6a5e'); g.addColorStop(1, '#ffb14a'); vx.fillStyle = g; vx.fillRect(0, 0, 512, 400);
    vx.fillStyle = '#ffe27a'; vx.beginPath(); vx.arc(380, 190, 46, 0, 7); vx.fill();
    for (let i = 0; i < 9; i++) { const x = ((i * 90 - t * 34) % 810 + 810) % 810 - 100, h = 80 + (i * 53) % 90; vx.fillStyle = '#26134f'; vx.fillRect(x, 330 - h, 74, h); vx.fillStyle = '#ffd36b'; for (let k = 0; k < 6; k++) if ((i * 7 + k) % 3) vx.fillRect(x + 12 + (k % 2) * 30, 344 - h + (k >> 1) * 28, 16, 14); }
    vx.fillStyle = '#1a0c38'; vx.fillRect(0, 330, 512, 70); const z = Math.abs(Math.sin(t * 3)) * 34; oyuncu(130, 330 - (t % 4 > 2.6 ? z : 0), 5, '#2fd0c0', (t * 6 | 0) % 2); oyuncu(210, 330, 5, '#ff4f6d', (t * 6 + 1 | 0) % 2);
    vx.fillStyle = '#fff'; vx.font = '700 40px Outfit, sans-serif'; vx.fillText(`${(t / 2 | 0) % 60 + 1}. bölüm`, 28, 62);
    vx.fillStyle = '#0002'; for (let y = 0; y < 400; y += 5) vx.fillRect(0, y, 512, 2); vt.needsUpdate = true;
  }; tv(1);
  const tvI = new THREE.PointLight('#ff9d7a', 0, 4); tvI.position.set(3.6, 1.7, -.9); sahne.add(tvI);
  const O = grup(3.12, 1.1, -1.72, .35), kolM = mat('#eef0f6', { roughness: .4 }); kutu(.36, .075, .17, kolM, 0, .05, -.01, O, .035);
  for (const s of [-1, 1]) { const k = ekle(new THREE.CapsuleGeometry(.05, .13, 6, 16), kolM, s * .165, .045, .07, O); k.rotation.set(1.45, 0, s * -.3); sil(.026, .03, .04, siy, s * .075, .095, .04, O); }
  ['#e0453a', '#2f6fe0', '#1f9d7a', '#f2b632'].forEach((k, i) => sil(.014, .014, .02, mat(k), .125 + Math.cos(i * 1.571) * .028, .09, -.03 + Math.sin(i * 1.571) * .028, O, 16)); kutu(.06, .02, .02, siy, -.125, .09, -.03, O, .004); kutu(.02, .02, .06, siy, -.125, .09, -.03, O, .004);

  /* sağ duvar: saha posteri ve gerçek saati gösteren saat */
  const A = grup(2.45, 3.45, -2.56); kutu(1.04, 1.4, .04, siy, 0, 0, 0, A);
  ekle(new THREE.PlaneGeometry(.94, 1.3), mat('#fff', { roughness: .8, map: doku(470, 650, (c, w, h) => {
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#12833f' : '#0f7338'; c.fillRect(0, i * h / 10, w, h / 10); }
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(26, 26, w - 52, h - 52); c.beginPath(); c.moveTo(26, h / 2); c.lineTo(w - 26, h / 2); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 66, 0, 7); c.stroke(); c.strokeRect(w / 2 - 105, 26, 210, 92); c.strokeRect(w / 2 - 105, h - 118, 210, 92);
    c.setLineDash([12, 10]); c.strokeStyle = '#ffe27a'; c.beginPath(); c.moveTo(150, 470); c.quadraticCurveTo(80, 300, 200, 230); c.quadraticCurveTo(320, 180, 250, 70); c.stroke(); c.setLineDash([]);
    [[235, 590], [95, 480], [190, 500], [280, 500], [375, 480], [130, 370], [235, 390], [340, 370], [100, 220], [235, 190], [370, 220]].forEach(([x, y], i) => { c.fillStyle = i ? '#ffd23c' : '#ff5b35'; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); });
  }) }), 0, 0, .025, A);
  const W = grup(3.95, 3.85, -2.55); { const o = sil(.4, .4, .07, mat('#ffc21f', { roughness: .35 }), 0, 0, 0, W, 48); o.rotation.x = 1.571; const y = sil(.345, .345, .02, mat('#fffaf0'), 0, 0, .035, W, 48); y.rotation.x = 1.571; }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, o = kutu(.018, i % 3 ? .04 : .075, .01, siy, Math.sin(a) * .29, Math.cos(a) * .29, .05, W, .002); o.rotation.z = -a; }
  const ibre = (w, h, m, z) => { const g = grup(0, 0, z, 0, W); kutu(w, h, .01, m, 0, h / 2 - .03, 0, g, .003); return g; }, akrep = ibre(.03, .2, siy, .06), yelkovan = ibre(.022, .29, siy, .07), saniye = ibre(.01, .31, kir, .08);

  /* masa altındaki bilgisayar kasası */
  const G = grup(-1.35, .02, -1.35, .12); kutu(.56, 1.12, 1.0, mat('#14172b', { roughness: .35, metalness: .4 }), 0, .56, 0, G, .03); const fanlar = [];
  for (let i = 0; i < 3; i++) { const f = grup(0, .24 + i * .32, .515, 0, G); ekle(new THREE.TorusGeometry(.125, .012, 10, 40), new THREE.MeshBasicMaterial({ color: ['#38c8ff', '#6f7bff', '#ff5ea8'][i] }), 0, 0, 0, f, false); for (let k = 0; k < 7; k++) { const o = kutu(.03, .1, .008, mat('#4b557f'), 0, .06, 0, null, .003); const d = new THREE.Group(); d.rotation.z = k / 7 * Math.PI * 2; o.rotation.y = .5; d.add(o); f.add(d); } fanlar.push(f); }

  /* bitki */
  const N = grup(4.75, 0, .1); sil(.34, .24, .5, mat('#f1e7d3', { roughness: .8 }), 0, .25, 0, N); const yM = mat('#3fae3a', { side: THREE.DoubleSide, roughness: .5 });
  const yp = new THREE.PlaneGeometry(.42, .95, 6, 10), ya = yp.attributes.position; for (let i = 0; i < ya.count; i++) { const v = (ya.getY(i) + .475) / .95; ya.setXYZ(i, ya.getX(i) * Math.sin(Math.pow(v, .7) * Math.PI) * 1.1, v * .95, -v * v * .5 + Math.abs(ya.getX(i)) * .35); } yp.computeVertexNormals();
  const yapraklar = []; for (let i = 0; i < 15; i++) { const a = i * 2.4, h = .5 + (i / 15) * 1.25, dal = new THREE.Group(); dal.position.set(0, .45, 0); dal.rotation.y = a; N.add(dal); boru([V(0, 0, 0), V(0, h * .6, -.05), V(0, h, -.24)], .012, yM, dal); const y = ekle(yp, yM, 0, h - .02, -.22, dal); y.rotation.x = -.75 + i * .035; yapraklar.push(y); }

  /* sandalye ve koltuk */
  const sand = (x, z, ry, k) => { const g = grup(x, 0, z, ry), m = mat('#fff', { map: mese.map, roughness: .5 }); kutu(1, .16, .95, mat(k, { roughness: 1, bumpMap: kumasB, bumpScale: 3 }), 0, .72, 0, g, .07); kutu(1, .75, .16, mat(k, { roughness: 1, bumpMap: kumasB, bumpScale: 3 }), 0, 1.2, -.5, g, .07).rotation.x = -.25; for (const s of [-1, 1]) { kutu(.07, .62, .07, m, s * .52, .31, .42, g); kutu(.07, 1.05, .07, m, s * .52, .5, -.5, g).rotation.x = -.12; kutu(.08, .05, 1.1, m, s * .52, 1.0, 0, g); kutu(.06, .4, .06, m, s * .52, .8, .42, g); } };
  sand(-3.3, 1.35, .85, '#c22a3c'); sand(3.2, 1.6, -.85, '#e9a12a');
  const M = grup(-.05, 0, 1.75, .2); kutu(1.1, .06, 1.1, mese, 0, .62, 0, M); for (const [x, z] of [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]]) kutu(.06, .6, .06, ceviz, x, .3, z, M);
  const st = doku(256, 256, (c, w) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#241a2c' : '#f1e3c8'; c.fillRect(x * 32, y * 32, 32, 32); } }); kutu(.78, .03, .78, ceviz, 0, .665, 0, M); const sy = ekle(new THREE.PlaneGeometry(.72, .72), mat('#fff', { map: st }), 0, .682, 0, M); sy.rotation.x = -1.571;
  const tasG = new THREE.LatheGeometry([[0, 0], [.03, 0], [.028, .02], [.014, .035], [.012, .08], [.022, .09], [.02, .115], [0, .125]].map(p => new THREE.Vector2(...p)), 16);
  for (let i = 0; i < 26; i++) { const b = i < 13, x = i % 13 % 8, z = (b ? 0 : 7) + (i % 13 > 7 ? (b ? 1 : -1) : 0), o = ekle(tasG, mat(b ? '#241a2c' : '#f6ecd6', { roughness: .35 }), -.315 + x * .09, .683, -.315 + z * .09, M); o.scale.y = z === 0 || z === 7 ? 1.5 : 1; }

  /* ışıklar */
  const gok = new THREE.HemisphereLight('#5a72ff', '#3a1a10', 1); sahne.add(gok);
  const gunes = new THREE.DirectionalLight('#ffd9a0', 0); gunes.position.set(6.6, 8.2, 13); gunes.target.position.set(-.4, 1.4, -2); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); Object.assign(gunes.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 30 }); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .03; sahne.add(gunes, gunes.target);
  const alt = new THREE.PointLight('#ff6a1e', 0, 5); alt.position.set(.2, .7, -2); sahne.add(alt);

  /* toz */
  const tz = new Float32Array(480); for (let i = 0; i < 160; i++) tz.set([(R() - .5) * 9, .5 + R() * 4, -2.2 + R() * 2.6], i * 3); const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tz, 3)); const toz = new THREE.Points(tg, new THREE.PointsMaterial({ color: '#ffe6bf', size: .02, transparent: true, opacity: .55, depthWrite: false, map: doku(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }) })); sahne.add(toz);

  /* dokunulabilir eşyalar */
  const hacim = (id, g, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.set(x, y, z); m.visible = false; g.add(m); g.updateMatrixWorld(); return { id, g, m, s: 1, hs: 1, ust: false }; };
  const esya = [hacim('hakkimda', C, 1.3, 1.65, .2, 0, 0, 0), hacim('analiz', T, 2.6, 1.6, .2, 0, 0, 0), hacim('pitchlab', F, .6, .7, .6, 0, .3, 0), hacim('pitchlab', B, 1.1, .85, .8, 0, .4, 0), hacim('oyun', TV, 1.6, 1.3, .8, 0, .65, 0), hacim('iletisim', P, .8, .55, .7, 0, .25, 0), hacim('yetenekler', S, 2.1, 4.5, .7, 0, 2.25, 0)];

  /* aynı malzemeli duran parçaları tek parçaya indir: yüzlerce çizim yerine onlarca */
  const oynar = new Set([...esya.map(e => e.g), ...Object.values(kitap), top, ahize, akrep, yelkovan, saniye, ...fanlar, gobo, ...yapraklar.map(y => y.parent)]);
  const birlestir = kok => {
    kok.updateMatrixWorld(true); const ters = kok.matrixWorld.clone().invert(), grup_ = new Map();
    (function gez(o) { for (const c of [...o.children]) { if (oynar.has(c)) continue; gez(c); if (!c.isMesh || !c.visible || !c.material.isMeshStandardMaterial || c.children.length) continue; const m = c.material, k = (m.map ? m.uuid : [m.roughness, m.metalness, m.side, m.clearcoat, m.clearcoatRoughness, m.bumpMap ? m.bumpMap.uuid : ''].join()) + c.castShadow; if (!grup_.has(k)) grup_.set(k, []); grup_.get(k).push(c); } })(kok);
    for (const l of grup_.values()) { if (l.length < 2) continue;
      const g = mergeGeometries(l.map(o => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(ters.clone().multiply(o.matrixWorld)); for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); const n = q.attributes.position.count, r = new Float32Array(n * 3), c = o.material.map ? new THREE.Color(1, 1, 1) : o.material.color; for (let i = 0; i < n; i++) c.toArray(r, i * 3); q.setAttribute('color', new THREE.BufferAttribute(r, 3)); return q; }));
      const m = l[0].material.map ? l[0].material : l[0].material.clone(); if (!m.map) { m.color.set('#fff'); m.vertexColors = true; }
      const y = new THREE.Mesh(g, m); y.castShadow = l[0].castShadow; y.receiveShadow = true; kok.add(y); for (const o of l) o.removeFromParent(); }
  };
  let once = 0; sahne.traverse(o => { if (o.isMesh && o.visible) once++; });
  birlestir(sahne); for (const o of oynar) if (o.isGroup && o !== gobo) birlestir(o);

  /* fare, lamba ve kasa kabloları */
  { const f = ekle(new THREE.SphereGeometry(.07, 24, 16), mat('#eef0f6', { roughness: .3, clearcoat: .6 }), 2.42, 1.565, -.85); f.scale.set(.72, .5, 1.1); boru([V(2.42, 1.565, -.93), V(2.4, 1.56, -1.3), V(2.3, 1.56, -1.7), V(2.3, 1.45, -2.2)], .008, siy); boru([V(-1.85, 1.57, -1.78), V(-1.8, 1.56, -2.05), V(-1.8, 1.2, -2.2), V(-1.9, .5, -2.45), V(-1.9, .42, -2.55)], .011, siy); kutu(.16, .16, .02, mat('#f4f1ea', { roughness: .4 }), -1.9, .42, -2.585); }
  const hikaye = hikayeKur(sahne), acilan = kitapKur(sahne, notlar);
  /* cilalı zemin: oda aşağıya aynalanıp parkeye yansır */
  const ay = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), ak = new THREE.PerspectiveCamera(), aM = new THREE.Matrix4(), aG = { value: 0 }, aU = V(0, 0, 0), aH = V(0, 0, 0);
  zemin.material.onBeforeCompile = s => { s.uniforms.aT = { value: ay.texture }; s.uniforms.aM = { value: aM }; s.uniforms.aG = aG; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 aM;varying vec4 vA;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvA=aM*modelMatrix*vec4(transformed,1.);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D aT;uniform float aG;varying vec4 vA;').replace('#include <opaque_fragment>', `vec2 au=vA.xy/vA.w*.5+.5+normal.xz*vec2(.0,.0);vec3 nd=normal-normalize(vNormal);au+=nd.xy*.05;float fr=.05+.55*pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);vec3 yn=(textureLod(aT,au,1.6).rgb+textureLod(aT,au,3.2).rgb)*.5;outgoingLight=mix(outgoingLight,yn,fr*aG);\n#include <opaque_fragment>`); };
  let zipla = 9, calma = 9, secili = null;
  let gun = 0, sonGun = -1, sonTahta = 0, cevre = null;
  const kr = (o, a, b, g) => o.lerpColors(a, b, g), c1 = new THREE.Color('#5068ff'), c2 = new THREE.Color('#cfe0ff'), d1 = new THREE.Color('#2443b8'), d2 = new THREE.Color('#2a5bff');
  const ayar = () => {
      const lamba = Math.max(0, 1 - gun * 3.2), g = Math.max(0, (gun - .34) / .66), e = g * g * (3 - 2 * g);
      spot.intensity = 68 * lamba; duvarIsik.intensity = 15 * lamba; koni.material.uniforms.g.value = lamba; koni.visible = lamba > 0; ampulM.color.setRGB(.5 + 3.4 * lamba, .45 + 2.6 * lamba, .35 + 1.3 * lamba);
      alt.intensity = 9 * lamba; tvI.intensity = 2.2 * (1 - e); gunes.intensity = 6.2 * e; gok.intensity = .5 * (1 - Math.min(1, gun * 2) * .6) + 2.1 * e; kr(gok.color, c1, c2, e); kr(duvarM.color, d1, d2, e);
      if (cevre) { sahne.environment = cevre[gun > .34 ? 1 : 0]; sahne.environmentIntensity = gun > .34 ? 1.7 * e : .9 * lamba; } else sahne.environmentIntensity = .07 + .34 * e; ekranM.color.setScalar(1.05 + .1 * e);
      renderer.shadowMap.needsUpdate = true; sonGun = gun; };
  // odanın kendisi gece ve gündüz birer kez çevre yansıması olarak pişirilir
  { const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), kk = new THREE.CubeCamera(.1, 40, rt), tm = renderer.toneMapping, l = []; kk.position.set(.2, 2.3, 1.4); toz.visible = false; renderer.toneMapping = THREE.NoToneMapping; hikaye.kare(0, 9, '', false); for (gun of [0, 1]) { ayar(); koni.visible = false; kk.update(renderer, sahne); l.push(pm.fromCubemap(rt.texture).texture); } cevre = l; renderer.toneMapping = tm; toz.visible = true; rt.dispose(); gun = 0; sonGun = -1; }
  return { sahne, kamera, esya, once, hikaye,
    modul(i) { mod = i; modT = -1; },
    yansit(w, h, acik) { // zemindeki yansımayı çiz (ana çizimden hemen önce)
      aG.value = acik ? 1 : 0; if (!acik) return; if (ay.width !== w || ay.height !== h) ay.setSize(w, h); kamera.updateMatrixWorld(); aU.setFromMatrixPosition(kamera.matrixWorld); kamera.getWorldDirection(aH).add(aU); aU.y *= -1; aH.y *= -1; ak.position.copy(aU); ak.up.set(0, 1, 0).applyQuaternion(kamera.quaternion); ak.up.y *= -1; ak.lookAt(aH); ak.updateMatrixWorld(); ak.projectionMatrix.copy(kamera.projectionMatrix); ak.projectionMatrixInverse.copy(kamera.projectionMatrixInverse); aM.multiplyMatrices(ak.projectionMatrix, ak.matrixWorldInverse);
      zemin.visible = false; renderer.setRenderTarget(ay); renderer.clear(); renderer.render(sahne, ak); zemin.visible = true; },
    kitapSec(ad) { secili = ad; }, kitapRenk: ad => kitap[ad].userData.renk,
    kitapBul(isin) { const h = isin.intersectObjects(Object.values(kitap).filter(o => o.visible), false)[0]; return h && Object.keys(kitap).find(a => kitap[a] === h.object); },
    dokun(id) { if (id === 'pitchlab') zipla = 0; if (id === 'oyun') kanal++; if (id === 'iletisim') calma = 0; },
    kare(t, dt, hedefGun, durak) {
    if (durak === 'hedef') hedefGun = Math.min(hedefGun, .2); // yapay zekâ durağında oda kararır
    // ipi çekince önce karanlık, sonra gün
    gun += Math.sign(hedefGun - gun) * Math.min(Math.abs(hedefGun - gun), dt * 1.25);
    if (gun !== sonGun) ayar();
    hikaye.kare(t, dt, durak, kamera.aspect <= 1);
    const z = new Date(), sn = z.getSeconds() + z.getMilliseconds() / 1000; saniye.rotation.z = -sn / 60 * Math.PI * 2; yelkovan.rotation.z = -(z.getMinutes() + sn / 60) / 60 * Math.PI * 2; akrep.rotation.z = -((z.getHours() % 12) + z.getMinutes() / 60) / 12 * Math.PI * 2;
    fanlar.forEach((f, i) => f.rotation.z = t * (5 + i));
    zipla += dt; calma += dt; const zp = zipla < 1.6 ? Math.abs(Math.sin(zipla / 1.6 * Math.PI * 3)) * .62 * Math.pow(1 - zipla / 1.6, 1.4) : 0; top.position.y = .32 + zp;
    top.rotation.y = t * .5 + (zipla < 1.6 ? Math.pow(zipla / 1.6 - 1, 3) * 12 : 0); top.rotation.x = Math.sin(t * .4) * .3; if (zipla < 1.7) renderer.shadowMap.needsUpdate = true;
    for (const e of esya) { e.hs = e.ust && durak === 'oda' ? 1.07 : 1; if (Math.abs(e.s - e.hs) > .0005) { e.s += (e.hs - e.s) * Math.min(1, dt * 11); e.g.scale.setScalar(e.s); } }
    acilan.kare(t, dt, durak === 'yetenekler' ? secili : null, kitap, kamera, kamera.aspect <= 1, gun);
    toz.rotation.y = Math.sin(t * .05) * .1; toz.position.y = Math.sin(t * .2) * .1;
    if ((durak === 'iletisim' && t % 3.4 < .9) || calma < 1.4) { ahize.rotation.z = Math.sin(t * 60) * .035; ahize.position.y = .405 + Math.abs(Math.sin(t * 40)) * .012; } else { ahize.rotation.z = 0; ahize.position.y = .4; }
    yapraklar.forEach((y, i) => { y.rotation.z = Math.sin(t * .8 + i) * .03; });
    if (t - sonTahta > .07 || t < sonTahta) { sonTahta = t; if (durak === 'analiz') tahta(t); if (durak === 'matematik') { cemberCiz(tx, t); tt.needsUpdate = true; } if (durak === 'hakkimda') { tx.fillStyle = '#143a33'; tx.fillRect(0, 0, 1024, 600); tt.needsUpdate = true; } if (durak === 'oda') tahta(t); if (durak === 'oyun' || durak === 'oda') tv(t); }
    if (durak === 'pitchlab') { if (modT < 0) modT = t; if (ekranM.map !== pT) { ekranM.map = pT; modT = t; } if (Math.abs(t - sonP) > .04) { sonP = t; pitchCiz(px, mod, t - modT); pT.needsUpdate = true; } } else if (ekranM.map !== ekranF && durak !== 'oda') ekranM.map = ekranF;
  } };
}
