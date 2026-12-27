// Kapanıştaki kutuların animasyonları
const kok = document.querySelector('.kutular'), kart = [...kok.querySelectorAll('.k')], tau = Math.PI * 2;
kart.forEach((k, i) => k.style.setProperty('--n', i));

const ciz = {
  // sinüs dalgası soldan sağa kare dalgaya, yani matematikten koda dönüşür
  k1(c, w, h, t) {
    c.lineJoin = 'round'; const orta = h * .48, b = h * .36;
    [[.16, 3, .9], [.32, 3, .45], [1, 5, 0]].forEach(([al, kal, faz]) => {
      c.globalAlpha = al; c.lineWidth = kal; c.strokeStyle = '#101a52'; c.beginPath();
      for (let x = -4; x <= w + 4; x += 3) { const a = x / w * 26 - t * 1.6 - faz, n = 1 + Math.max(0, x / w - .12) * 13; let y = 0; for (let k = 0; k < 14; k++) y += Math.sin((2 * k + 1) * a) / (2 * k + 1) * Math.min(1, Math.max(0, n - k)); c.lineTo(x, orta - y * b * 1.15); } c.stroke();
    }); c.globalAlpha = 1;
  },
  // oyuncular topu kovalar
  k2(c, w, h, t, d) {
    c.strokeStyle = '#ffffff40'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.beginPath(); c.moveTo(w / 2, 2); c.lineTo(w / 2, h - 2); c.moveTo(w / 2 + h * .22, h * .5); c.arc(w / 2, h * .5, h * .22, 0, tau); c.rect(2, h * .24, h * .3, h * .52); c.rect(w - 2 - h * .3, h * .24, h * .3, h * .52); c.stroke();
    d.o ||= Array.from({ length: 90 }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h * .6, f: Math.random() * tau, r: 14 + Math.random() * h * .3 }));
    const bx = w * (.5 + .38 * Math.sin(t * .7)), by = h * (.5 + .32 * Math.sin(t * 1.5));
    for (const o of d.o) { o.x += (bx + Math.cos(o.f + t * .5) * o.r * 1.9 - o.x) * .022; o.y += (by + Math.sin(o.f + t * .5) * o.r - o.y) * .022; c.fillStyle = o.f > 3.1 ? '#ffd23c' : '#ffffffd0'; c.beginPath(); c.arc(o.x, o.y, 2.6, 0, tau); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 9, 0, tau); c.fill(); c.fillStyle = '#101a52'; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; c.beginPath(); c.arc(bx + Math.cos(a) * 4.6, by + Math.sin(a) * 4.6, 2.2, 0, tau); c.fill(); }
  },
  // 60 bölüm, üstünde koşan oyun karakteri
  k3(c, w, h, t) {
    const n = 15, g = w / n, u = Math.min(g, h / 5.8), ust = h - u * 4, don = (t * 9) % 78; for (let i = 0; i < 60; i++) { c.fillStyle = i < don ? '#ffd23c' : '#ffffff38'; c.fillRect(i % n * g, ust + (i / n | 0) * u, g - 4, u - 4); }
    const k = Math.min(59, don), s = Math.max(2, u / 8), x = (k % n) * g, zy = Math.abs(Math.sin(t * 7)) * s * 3, y = ust + (k / n | 0) * u - zy, a = (t * 8 | 0) % 2;
    c.fillStyle = '#101a52'; c.fillRect(x, y - 9 * s, 6 * s, 2 * s); c.fillStyle = '#ffd9b0'; c.fillRect(x, y - 7 * s, 6 * s, 3 * s); c.fillStyle = '#2fd0c0'; c.fillRect(x, y - 4 * s, 6 * s, 3 * s); c.fillStyle = '#101a52'; c.fillRect(x + (a ? 0 : s), y - s, 2 * s, s * 1.4); c.fillRect(x + (a ? 4 : 3) * s, y - s, 2 * s, s * 1.4);
  }
};
const tuval = Object.keys(ciz).map(ad => ({ ad, e: kok.querySelector(`.${ad} canvas`), d: {} }));
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
let acik = false, boyutlu = false;
function boyutla() { const p = Math.min(2, devicePixelRatio || 1); for (const k of tuval) { k.w = k.e.clientWidth; k.h = k.e.clientHeight; k.e.width = k.w * p; k.e.height = k.h * p; k.c = k.e.getContext('2d'); k.c.setTransform(p, 0, 0, p, 0, 0); k.d = {}; } boyutlu = true; }
const kare = z => { if (!boyutlu) boyutla(); for (const k of tuval) { k.c.clearRect(0, 0, k.w, k.h); ciz[k.ad](k.c, k.w, k.h, sakin ? 6 : z / 1000, k.d); } if (acik && !sakin) requestAnimationFrame(kare); };
new ResizeObserver(() => { boyutlu = false; if (!acik || sakin) requestAnimationFrame(kare); }).observe(kok);

// "Konuşalım" ekranı: üç katmanlı gündüz şehri, bulutlar ve Atakule
{
  let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, W = 1600, H = 520;
  const katman = (renk, cam, taban, oynak, gen, ata) => {
    let s = ''; if (ata) s += `<g fill="${renk}"><path d="M1096 520l10-300h20l10 300z"/><path d="M1068 176h96l-22 46h-52z"/><rect x="1066" y="164" width="100" height="12" fill="#ffb01f"/><path d="M1074 164q42-44 84 0z"/><rect x="1113" y="60" width="6" height="90"/></g>`;
    for (let x = -20; x < W + 20;) { const w = gen * (.7 + R() * .7), h = taban + R() * oynak, y = H - h; if (!(ata && x + w > 1040 && x < 1190)) { s += `<rect x="${x | 0}" y="${y | 0}" width="${w + 1 | 0}" height="${h | 0}" fill="${renk}"/>`; if (R() < .5) s += `<rect x="${x + w * .2 | 0}" y="${y - 16 | 0}" width="${w * .25 | 0}" height="17" fill="${renk}"/>`; for (let b = y + 20; b < H - 20; b += 34) for (let a = x + 14; a < x + w - 24; a += 30) if (R() < .82) s += `<rect x="${a | 0}" y="${b | 0}" width="14" height="19" fill="${cam}"/>`; } x += w; }
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
  };
  document.querySelector('.konus').insertAdjacentHTML('afterbegin', '<div class="gunes"></div><div class="bulut"></div><div class="bulut"></div><div class="bulut"></div>' + katman('#b9b4dc', '#cfcdf0', 210, 150, 90, true) + katman('#e39a6a', '#ffd9a0', 120, 130, 120) + katman('#b4553d', '#ffcf7a', 40, 110, 150));
}

let zam; export function kutular(say) {
  new IntersectionObserver(([g]) => {
    if (g.isIntersecting === acik) return; acik = g.isIntersecting; clearTimeout(zam); kok.classList.toggle('gor', acik); kok.classList.remove('bitti');
    if (acik) { say(kok); requestAnimationFrame(kare); zam = setTimeout(() => kok.classList.add('bitti'), 1700); }
  }, { rootMargin: '-12% 0px -12%' }).observe(kok);
}
// fareyle eğilme ve karttaki parlama
kok.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const k = e.target.closest('.k,#cevir'); for (const o of kart) if (o !== k) { o.style.setProperty('--rx', '0deg'); o.style.setProperty('--ry', '0deg'); } if (!k) return; const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; k.style.setProperty('--ry', (x - .5) * 14 + 'deg'); k.style.setProperty('--rx', (.5 - y) * 14 + 'deg'); k.style.setProperty('--px', x * 100 + '%'); k.style.setProperty('--py', y * 100 + '%'); });
