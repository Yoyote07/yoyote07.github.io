'use strict';

// ── Langue ──────────────────────────────────────
// Même choix que sur l'accueil (bouton FR / EN, mémorisé), ou ?lang=en dans l'adresse
let lang = 'fr';
try { lang = localStorage.getItem('lang') === 'en' ? 'en' : 'fr'; } catch (e) { /* stockage indisponible */ }
const q = new URLSearchParams(location.search).get('lang');
if (q === 'en' || q === 'fr') lang = q;
const tr = (fr, en) => (lang === 'en' ? en : fr);
if (lang === 'en') {
  const EN = {
    title: 'Page not found<span class="dot-acc">.</span>',
    desc: "This link doesn't lead anywhere — it may have been moved or never existed.",
    home: 'Back to home',
    contact: 'Contact me',
  };
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = EN[el.dataset.i18n]; });
  document.documentElement.lang = 'en';
  document.title = 'Page not found — Yoyote';
}

// ── 404 en particules ───────────────────────────
// Le « 404 » est fait de points qui s'assemblent au chargement, fuient la souris
// (ou le doigt) et reviennent en place ; un clic les fait exploser.
(function () {
  const box    = document.getElementById('err-404');
  const canvas = document.getElementById('err-canvas');
  const hint   = document.getElementById('err-hint');
  if (!box || !canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const TEXT = css.getPropertyValue('--text').trim() || '#f5f0eb';
  const ACC  = css.getPropertyValue('--acc').trim()  || '#f97316';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = window.matchMedia('(pointer: coarse)').matches;

  let W = 0, H = 0, PAD = 0, size = 3, parts = [], raf = null;
  let px = -1e9, py = -1e9, radius = 80;
  let loose = 0; // après un clic : ressort relâché un instant, les points volent plus loin

  // Échantillonne le texte dessiné hors écran pour placer les points
  function build() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = box.clientWidth;
    H = Math.round(W * 0.42);
    // Marge invisible au-dessus et en dessous pour que l'explosion ne soit pas coupée
    PAD = Math.round(H * 0.35);
    canvas.width = W * dpr; canvas.height = (H + 2 * PAD) * dpr;
    canvas.style.height = H + 2 * PAD + 'px';
    canvas.style.margin = -PAD + 'px 0';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    const fs = H * 1.05;
    o.font = `800 ${fs}px Inter, system-ui, sans-serif`;
    o.textBaseline = 'middle';
    const w4 = o.measureText('4').width, w40 = o.measureText('40').width;
    const x0 = 0; // collé à gauche, aligné avec le titre
    o.fillText('404', x0, H / 2 + fs * 0.04);
    const data = o.getImageData(0, 0, W, H).data;

    const step = Math.max(4, Math.round(W / 115));
    size = step * 0.62;
    radius = Math.max(60, W / 7);
    const old = parts;
    parts = [];
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        if (data[(y * W + x) * 4 + 3] < 128) continue;
        const mid = x > x0 + w4 && x < x0 + w40; // le « 0 » central en orange
        const p = { hx: x, hy: y + PAD, x: x, y: y + PAD, vx: 0, vy: 0, c: mid ? ACC : TEXT };
        if (!still && !old.length) { // arrivée : les points partent d'un peu partout
          const a = Math.random() * Math.PI * 2, r = W * (0.4 + Math.random() * 0.6);
          p.x = W / 2 + Math.cos(a) * r; p.y = PAD + H / 2 + Math.sin(a) * r * 0.6;
        }
        parts.push(p);
      }
    }
    wake();
  }

  function frame() {
    ctx.clearRect(0, 0, W, H + 2 * PAD);
    let moving = false;
    const k = 0.06 * (1 - 0.9 * loose), damp = 0.84 + 0.11 * loose;
    loose *= 0.965;
    if (loose < 0.01) loose = 0;
    for (const p of parts) {
      if (!still) {
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
        if (d2 < radius * radius) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / radius) * 6;
          p.vx += dx / d * f; p.vy += dy / d * f;
        }
        p.vx = (p.vx + (p.hx - p.x) * k) * damp; // ressort + frottement : petit rebond
        p.vy = (p.vy + (p.hy - p.y) * k) * damp;
        p.x += p.vx; p.y += p.vy;
        if (loose || Math.abs(p.vx) + Math.abs(p.vy) > 0.03 || Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y) > 0.3) moving = true;
      }
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, size, size);
    }
    // Plus rien ne bouge : on arrête la boucle (la souris la relance)
    raf = moving && !still ? requestAnimationFrame(frame) : null;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    px = e.clientX - r.left; py = e.clientY - r.top;
    wake();
  }
  function blast(e) {
    if (still) return;
    pointer(e);
    for (const p of parts) {
      const dx = p.x - px, dy = p.y - py, d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = 16 * Math.max(0.2, 1 - d / W);
      p.vx += dx / d * f + (Math.random() - 0.5) * 5;
      p.vy += dy / d * f + (Math.random() - 0.5) * 5;
    }
    loose = 1;
    if (touch) px = py = -1e9; // au doigt, pas de répulsion qui reste après le tap
    wake();
  }

  canvas.addEventListener('pointermove', pointer);
  canvas.addEventListener('pointerdown', blast);
  canvas.addEventListener('pointerleave', () => { px = py = -1e9; wake(); });
  canvas.addEventListener('pointercancel', () => { px = py = -1e9; wake(); });

  let timer, lastW = 0;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (box.clientWidth !== lastW) { lastW = box.clientWidth; build(); } }, 150);
  });

  // On attend la police pour que les points dessinent bien Inter
  const ready = document.fonts && document.fonts.load ? document.fonts.load('800 100px Inter') : Promise.resolve();
  ready.catch(() => {}).then(() => {
    box.classList.add('live');
    lastW = box.clientWidth;
    build();
    if (hint && !still) hint.textContent = touch ? tr('Touche-le pour le faire exploser.', 'Tap it to make it explode.') : tr('Passe la souris dessus, ou clique.', 'Hover over it, or click.');
  });
})();
