// Raftan uçup açılan kitap: sol sayfada açıklama, sağ sayfada o yeteneğin canlı örneği
import * as THREE from 'three';

const F = (c, b, k = 500) => { c.font = `${k} ${b}px Outfit, sans-serif`; }, sik = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), yum = x => { x = sik(x); return x * x * (3 - 2 * x); };
const kutu = (c, x, y, w, h, r, k) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const MUR = '#141b45', KOD = 'ui-monospace, Consolas, monospace';
const daktilo = (c, satir, x, y, a, t, renk) => { let n = Math.floor(t * 24); satir.forEach((s, i) => { const p = s.slice(0, Math.max(0, n)); c.fillStyle = renk; c.fillText(p, x, y + i * a); if (n >= 0 && n < s.length) c.fillRect(x + c.measureText(p).width + 3, y + i * a - 22, 12, 27); n -= s.length; }); };
// HTML, CSS ve JavaScript aynı sayfayı sırayla kurar
const sayfa = (c, t, iskelet, stil, hareket) => {
  const g = i => yum(t * 1.6 - i * .55), z = hareket ? Math.sin(t * 3) * 10 : 0, bos = '#c9cbd8';
  const p = (i, x, y, w, h, renk, r) => { const k = iskelet ? g(i) : 1, s = stil ? yum(t * 1.3 - i * .35) : iskelet ? 0 : 1; if (k <= 0) return; c.globalAlpha = k; kutu(c, x, y + (1 - k) * 40, w, h, r * s, bos); if (s > 0) { c.globalAlpha = s; kutu(c, x, y, w, h, r * s, renk); } c.globalAlpha = 1; };
  c.strokeStyle = MUR; c.lineWidth = 4; c.beginPath(); c.roundRect(36, 60, 440, 560, 16); c.stroke(); c.beginPath(); c.moveTo(36, 104); c.lineTo(476, 104); c.stroke(); ['#e0453a', '#f2b632', '#1f9d7a'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(62 + i * 24, 82, 7, 0, 7); c.fill(); });
  p(0, 60, 126, 392, 46, '#1f49e0', 12); p(1, 60, 192, 392, 150, '#ffb01f', 22);
  for (let i = 0; i < 3; i++) p(2 + i, 60 + i * 134, 362 + (hareket ? Math.max(0, Math.sin(t * 3 - i)) * -26 : 0), 124, 128, ['#e0231f', '#0b7a3b', '#8a3fb0'][i], 18);
  const bas = hareket && t % 2 > 1.5; p(5, 156 + (bas ? 5 : 0), 520 + (bas ? 3 : 0), 200 - (bas ? 10 : 0), 62 - (bas ? 6 : 0), MUR, 31);
  if (iskelet) { F(c, 22, 600); c.fillStyle = MUR; ['<nav>', '<header>', '<section>'].forEach((s, i) => { c.globalAlpha = g(i); c.fillText(s, 76, [157, 274, 432][i]); }); c.globalAlpha = 1; }
  if (hareket) { F(c, 24, 600); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(`Tık: ${Math.floor(t / 2)}`, 256, 559); c.textAlign = 'left'; const mx = 300 + Math.sin(t * Math.PI) * 60, my = 580 + Math.cos(t * Math.PI) * 24; c.fillStyle = '#fff'; c.strokeStyle = MUR; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx, my + 36); c.lineTo(mx + 9, my + 27); c.lineTo(mx + 24, my + 27); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff5b35'; c.beginPath(); c.arc(256 + z * 12, 266 - Math.abs(Math.cos(t * 3)) * 46, 20, 0, 7); c.fill(); }
};
const konus = (c, t, l, k) => { l.forEach((s, i) => { const o = yum(t * 1.4 - i * 1.5); if (o <= 0) return; F(c, 38, 600); const w = c.measureText(s).width + 56, x = i % 2 ? 476 - w : 36, y = 130 + i * 128; c.save(); c.translate(i % 2 ? 476 : 36, y + 84); c.scale(o, o); c.translate(-(i % 2 ? 476 : 36), -(y + 84)); c.fillStyle = i % 2 ? MUR : k; c.beginPath(); c.roundRect(x, y, w, 84, i % 2 ? [36, 36, 4, 36] : [36, 36, 36, 4]); c.fill(); c.fillStyle = '#fff'; c.fillText(s, x + 28, y + 55); c.restore(); }); };

const ORNEK = {
  C(c, t) { c.font = `600 25px ${KOD}`; daktilo(c, ['double s = 0;', 'for (int k=0; k<n; k++)', '  s += 1.0/(1L << k);'], 36, 90, 42, t, MUR); const n = Math.min(12, Math.floor(Math.max(0, t - 2.4) * 2.2)); let s = 0; for (let k = 0; k < n; k++) s += 1 / 2 ** k;
    let x = 60, y = 250, w = 392, h = 280; for (let k = 0; k < Math.min(n, 9); k++) { const y2 = k % 2 === 0; const a = y2 ? w / 2 : w, b = y2 ? h : h / 2; kutu(c, x + 2, y + 2, a - 4, b - 4, 6, ['#1f49e0', '#ffb01f', '#e0231f', '#0b7a3b', '#8a3fb0', '#38a8d8'][k % 6]); if (k < 4) { c.fillStyle = '#fff'; F(c, 40 - k * 6, 600); c.textAlign = 'center'; c.fillText('1/' + 2 ** (k + 1), x + a / 2, y + b / 2 + 12); c.textAlign = 'left'; } if (y2) { x += a; w /= 2; } else { y += b; h /= 2; } } c.strokeStyle = MUR; c.lineWidth = 4; c.strokeRect(60, 250, 392, 280); F(c, 40, 600); c.fillStyle = MUR; c.fillText(`s = ${s.toFixed(6)}`, 60, 602); },
  Python(c, t) { F(c, 26, 600); c.fillStyle = MUR; c.fillText('Veri', 40, 88); c.fillText('Web sitesi', 306, 88); for (let i = 0; i < 7; i++) { kutu(c, 40, 112 + i * 68, 150, 54, 8, i % 2 ? '#dfe3f3' : '#cdd4ee'); c.fillStyle = '#7d88b5'; c.fillRect(54, 126 + i * 68, 60, 9); c.fillRect(54, 145 + i * 68, 104, 9); } c.strokeStyle = MUR; c.lineWidth = 4; c.beginPath(); c.roundRect(306, 112, 170, 462, 14); c.stroke();
    for (let i = 0; i < 6; i++) { const d = t * .55 - i * .32; if (d > 1) { const p = sik((d - 1) * 5); kutu(c, 322 + (i % 2) * 72, 132 + (i >> 1) * 146, 66, 130 * p, 10, ['#1f49e0', '#ffb01f', '#e0231f', '#0b7a3b', '#8a3fb0', '#38a8d8'][i]); } else if (d > 0) { const e = yum(d); for (let k = 0; k < 5; k++) { const q = sik(e * 1.3 - k * .07), x = 190 + (330 + (i % 2) * 72 - 190) * q, y = 140 + i * 68 + (190 + (i >> 1) * 146 - 140 - i * 68) * q + Math.sin(q * 9 + k) * 13; kutu(c, x, y, 13, 13, 4, '#2f6fe0'); } } } },
  Java(c, t) { kutu(c, 136, 76, 240, 96, 14, MUR); F(c, 34, 600); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('class Oyuncu', 256, 136); ['Kaleci', 'Forvet', 'Defans'].forEach((s, i) => { const e = yum(t * 1.1 - .4 - i * .6), x = 96 + i * 160, y = 420; if (e <= 0) return; c.strokeStyle = MUR; c.lineWidth = 4; c.setLineDash([9, 8]); c.lineDashOffset = -t * 30; c.beginPath(); c.moveTo(256, 172); c.lineTo(256 + (x - 256) * e, 172 + (y - 90 - 172) * e); c.stroke(); c.setLineDash([]); if (e > .9) { const z = Math.sin(t * 4 + i) * 8, k = ['#ff5b35', '#1f49e0', '#0b7a3b'][i]; c.fillStyle = k; c.beginPath(); c.arc(x, y - 50 + z, 26, 0, 7); c.fill(); kutu(c, x - 38, y - 18 + z, 76, 92, 22, k); F(c, 27, 600); c.fillStyle = MUR; c.fillText(s, x, y + 130); } }); c.textAlign = 'left'; },
  HTML: (c, t) => sayfa(c, t, true), CSS: (c, t) => sayfa(c, t, false, true), JavaScript: (c, t) => sayfa(c, t, false, false, true),
  'İngilizce': (c, t) => konus(c, t, ['Hello!', "I'm Boran.", 'Nice to meet you.'], '#1f49e0'), 'İspanyolca': (c, t) => konus(c, t, ['¡Hola!', 'Soy Boran.', 'Mucho gusto.'], '#e0231f'), 'Flemenkçe': (c, t) => konus(c, t, ['Hallo!', 'Ik ben Boran.', 'Aangenaam.'], '#e8743b')
};

export function kitapKur(sahne, notlar) {
  const kok = new THREE.Group(); kok.visible = false; sahne.add(kok);
  const kapakM = new THREE.MeshStandardMaterial({ roughness: .75, envMapIntensity: .6 }), kagit = new THREE.MeshStandardMaterial({ color: '#f3ead6', roughness: .9 });
  const yap = () => { const e = document.createElement('canvas'); e.width = 512; e.height = 680; const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c: e.getContext('2d'), t, m: new THREE.MeshBasicMaterial({ map: t }) }; }, SOL = yap(), SAG = yap();
  const yari = (y, s) => { const g = new THREE.Group(), k = (w, h, d, m, x, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x * y, 0, z); g.add(o); }; k(.78, 1.06, .025, kapakM, .39, -.045); k(.74, 1, .055, kagit, .37, -.006); const p = new THREE.Mesh(new THREE.PlaneGeometry(.74, .9827), s.m); p.position.set(.37 * y, 0, .0225); g.add(p); kok.add(g); return g; }, sol = yari(-1, SOL), sag = yari(1, SAG);
  const sirt = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.06, .025), kapakM); sirt.position.z = -.05; kok.add(sirt);
  const kagitCiz = (c, y) => { const g = c.createLinearGradient(0, 0, 512, 0); const a = ['#fffaf0', '#fbf3e2', '#d9cdb4']; (y < 0 ? a : [...a].reverse()).forEach((k, i) => g.addColorStop(y < 0 ? [0, .8, 1][i] : [0, .2, 1][i], k)); c.fillStyle = g; c.fillRect(0, 0, 512, 680); };
  let ad = null, k = 0, bas = 0, sonC = 0; const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), yon = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const solCiz = kr => { const c = SOL.c; kagitCiz(c, -1); c.fillStyle = kr; c.fillRect(0, 0, 512, 210); let b = 112; do F(c, b -= 4, 700); while (c.measureText(ad).width > 430); c.fillStyle = ['#f1e7d3', '#f2b632', '#7cc4e8'].includes(kr) ? MUR : '#fff'; c.fillText(ad, 38, 158); c.fillStyle = MUR; F(c, 42); let y = 296, s = ''; for (const w of notlar[ad].split(' ')) { if (c.measureText(s + w).width > 430) { c.fillText(s, 38, y); y += 56; s = ''; } s += w + ' '; } c.fillText(s, 38, y); SOL.t.needsUpdate = true; };
  return { kare(t, dt, istenen, kitaplar, kamera, dar, gun) {
    if (ad !== istenen) { k -= dt * 2.6; if (k <= 0 || !ad) { k = 0; if (ad) kitaplar[ad].visible = true; ad = istenen; if (ad) { bas = 0; kapakM.color.set(kitaplar[ad].userData.renk); solCiz(kitaplar[ad].userData.renk); } } } else if (ad) k = Math.min(1, k + dt * .85);
    kok.visible = !!ad && k > .001; if (!kok.visible) return; kitaplar[ad].visible = false; if (k > .75) bas += dt;
    kitaplar[ad].getWorldPosition(P0); kamera.getWorldDirection(yon); const en = kamera.aspect * (dar ? .9 : kamera.aspect < 1.4 ? .49 : .54), u = Math.min(3.95, 1.62 / (.849 * Math.min(en, 1.05))), kay = dar ? 0 : 0;
    P1.copy(kamera.position).addScaledVector(yon, u); P1.y += Math.sin(t * 1.1) * .012 + kay;
    const g = yum(k / .72), ac = yum((k - .42) / .58), yay = Math.sin(g * Math.PI); kok.position.lerpVectors(P0, P1, g); kok.position.z += yay * .35; kok.position.y += yay * .16;
    E.copy(kamera.quaternion); Q.setFromAxisAngle(Y, Math.PI); kok.quaternion.copy(Q).slerp(E, 0); const d = Math.PI * (1 - yum(k / .8)); Q.setFromAxisAngle(Y, d); kok.quaternion.copy(E).slerp(new THREE.Quaternion(), 1 - g).multiply(Q);
    kok.rotateX(-.1 * ac + Math.sin(t * .8) * .012); kok.rotateY(Math.sin(t * .6) * .035 * ac); kok.scale.setScalar(.62 + .38 * g);
    const kapali = Math.PI / 2 - .04; sag.rotation.y = -kapali * (1 - ac) - .1 * ac; sol.rotation.y = kapali * (1 - ac) + .1 * ac;
    const p = .72 + .26 * gun; SOL.m.color.setScalar(p); SAG.m.color.setScalar(p);
    if (Math.abs(t - sonC) > .033) { sonC = t; kagitCiz(SAG.c, 1); SAG.c.save(); ORNEK[ad](SAG.c, bas % 9); SAG.c.restore(); SAG.t.needsUpdate = true; }
  }, get acik() { return k; } };
}
