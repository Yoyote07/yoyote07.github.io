'use strict';

// ── Réglages ────────────────────────────────────
// Laisser vide pour désactiver la fonction correspondante
const CONFIG = {
  wazalisInvite: 'wazalis-1349854000735850617', // code d'une invitation permanente de Wazalis (discord.gg/XXXX → 'XXXX')
  discordUserId: '919615768499478548', // identifiant Discord, pour afficher le statut via Lanyard
};

// ── Typed name ──────────────────────────────────
(function () {
  const el  = document.getElementById('typed-name');
  const cur = document.getElementById('blink');
  const text = 'Yoyote';
  let i = 0;
  el.textContent = '';
  function type() {
    if (i <= text.length) {
      el.textContent = text.slice(0, i++);
      setTimeout(type, i === 1 ? 500 : 80 + Math.random() * 55);
    } else {
      setTimeout(() => { if (cur) cur.style.display = 'none'; }, 2200);
    }
  }
  setTimeout(type, 700);
})();

// ── Carousel infini ─────────────────────────────
// Avant le glow, pour que les cartes copiées en profitent aussi
(function () {
  const inner = document.getElementById('carousel-inner');
  if (!inner) return;
  const clone = inner.cloneNode(true);
  clone.removeAttribute('id');
  clone.setAttribute('aria-hidden', 'true');
  inner.parentElement.appendChild(clone);
})();

// ── Langue (FR / EN) ────────────────────────────
// La page est écrite en français ; les textes anglais sont ici, reliés par data-i18n.
// Langue : ?lang=en|fr dans l'adresse, sinon le dernier choix du visiteur, sinon français.
let lang = 'fr';
const tr = (fr, en) => (lang === 'en' ? en : fr);
const langHooks = []; // rappelées après chaque changement de langue

// Textes anglais (HTML écrit ici, jamais venu de l'extérieur)
const EN = {
  'meta.desc': 'Yoyote, Discord project founder, staff member (administration, moderation) across several communities and systems and network administrator in a work-study programme.',
  'nav.about': 'About',
  'nav.projects': 'Projects',
  'hero.badge': 'Available for collaboration',
  'hero.sub': '<span class="nw">Founder</span> <span class="sep">·</span> <span class="nw">Discord staff</span> <span class="sep">·</span> <span class="nw">Systems &amp; network admin</span>',
  'tag.sysnet': 'Systems &amp; networks',
  'hero.desc': 'I create, structure and run Discord communities.<br class="br-d" /> From designing the server to managing members day to day.',
  'hero.cta.projects': 'My projects',
  'hero.cta.contact': 'Contact me',
  'about.title': 'Communities built to <em>last</em>.',
  'about.p1': "I've been involved in the Discord world for several years: founding my own servers, joining existing teams as an admin or moderator, and helping streamers manage their Twitch communities.",
  'about.job': "Outside of Discord, I'm a systems and network administrator in a work-study programme, which I started right after high school. A job that shares what I enjoy on Discord: keeping things well organised and running smoothly.",
  'about.p2': 'My approach: put people first. You can feel a good community from the very first message.',
  'about.cta': "Let's work together →",
  'stat.communities': 'Active communities',
  'stat.members': 'Members on Wazalis',
  'stat.founded': 'Projects founded',
  'stat.tickets': 'Tickets handled',
  'projects.title': "What I'm <em>working on</em>.",
  'carousel.prev': 'Previous project',
  'carousel.next': 'Next project',
  'carousel.dots': 'Choose a project',
  'carousel.list': 'Project list',
  'skip': 'Skip to content',
  'role.founder': 'Founder',
  'role.admin': 'Administrator',
  'role.mod': 'Moderator',
  'role.modsupport': 'Moderator · Support',
  'card.wazalis': 'A chill community server I built from scratch. <span class="wazalis-count">530</span>+ members, a friendly atmosphere and a place where everyone fits in.',
  'card.nexy': "A project I founded. I lead communication with users, gather feedback and look after the project's image within the community.",
  'card.lspdfr': 'Staff member in a community dedicated to the LSPDFR mod for GTA V. Handling support tickets and moderating discussions.',
  'card.ryze': 'Administrator of the esports team. Complete overhaul of their Discord server, organisation structure and day-to-day management.',
  'card.smg3': 'Moderator of a mostly English-speaking community. Handling multilingual conversations and keeping the space healthy for everyone.',
  'card.twitch': 'Moderator for several Twitch streamers. Running the chat, handling interactions and keeping a positive atmosphere during streams.',
  'card.twitch.title': 'Twitch streamers',
  'tag.members': '<span class="wazalis-count">530</span>+ members',
  'tag.community': 'Community',
  'tag.project': 'Project',
  'tag.moderation': 'Moderation',
  'tag.esport': 'Esports',
  'tag.overhaul': 'Server overhaul',
  'tag.english': 'English-speaking',
  'contact.title': "Got a project? <em>Let's talk.</em>",
  'contact.text': 'The best way to reach me is Discord.',
  'copy.title': 'Copy',
  'copy.aria': 'Copy Discord username',
  'rights': 'All rights reserved.',
  'profile.title': 'Open my Discord profile',
  'profile.aria': 'Open my Discord profile (new tab)',
  'svc.label': 'What I offer',
  'svc.title': 'What I can <em>do for you</em>.',
  'svc.create': 'Server creation',
  'svc.create.d': 'A server designed from scratch or completely rethought: channels, categories, rules and atmosphere tailored to your community.',
  'svc.roles': 'Roles &amp; permissions',
  'svc.roles.d': 'A clear structure: who sees what, who can do what. Easy to manage, with no loopholes.',
  'svc.mod': 'Moderation',
  'svc.mod.d': 'A moderation team, rules and processes to keep the space healthy and welcoming.',
  'svc.support': 'Support &amp; tickets',
  'svc.support.d': 'A ticket system and request tracking, so every member gets an answer.',
  'svc.cta': 'Interested in any of these?',
};

(function () {
  const btn = document.getElementById('lang-toggle');
  // [attribut de repérage, attribut traduit] ; null = contenu de l'élément
  const KINDS = [['data-i18n', null], ['data-i18n-aria', 'aria-label'], ['data-i18n-title', 'title'], ['data-i18n-content', 'content']];
  const FR = {}; // textes français d'origine, relevés une fois (cartes copiées du carrousel comprises)
  KINDS.forEach(([mark, attr]) => document.querySelectorAll('[' + mark + ']').forEach(el => {
    const id = mark + ':' + el.getAttribute(mark);
    if (!(id in FR)) FR[id] = attr ? el.getAttribute(attr) : el.innerHTML;
  }));

  function apply(next) {
    lang = next;
    KINDS.forEach(([mark, attr]) => document.querySelectorAll('[' + mark + ']').forEach(el => {
      const key = el.getAttribute(mark);
      const value = lang === 'en' ? EN[key] : FR[mark + ':' + key];
      if (value === undefined) return;
      if (attr) el.setAttribute(attr, value);
      else el.innerHTML = value;
    }));
    document.documentElement.lang = lang;
    if (btn) {
      const other = lang === 'en' ? 'fr' : 'en';
      // Texte visible « EN » / « FR », complété pour les lecteurs d'écran (nom lisible à la voix)
      const code = document.createTextNode(other.toUpperCase());
      const full = document.createElement('span');
      full.className = 'sr-only';
      full.textContent = other === 'en' ? ' (English)' : ' (Français)';
      btn.replaceChildren(code, full);
      btn.setAttribute('lang', other);
    }
    langHooks.forEach(fn => fn());
  }
  function save(l) { try { localStorage.setItem('lang', l); } catch (e) { /* stockage indisponible */ } }

  let start = new URLSearchParams(location.search).get('lang');
  if (start === 'fr' || start === 'en') save(start);
  else { try { start = localStorage.getItem('lang'); } catch (e) { start = null; } }
  if (start === 'en') apply('en');

  if (btn) btn.addEventListener('click', () => {
    const next = lang === 'en' ? 'fr' : 'en';
    save(next);
    apply(next);
  });
})();

// ── Flèches du carrousel ────────────────────────
// Défilement auto : on avance l'animation CSS jusqu'à la carte suivante, puis il reprend.
// Défilement manuel (animations réduites) : on fait défiler la piste.
(function () {
  const track = document.getElementById('carousel-track');
  const prev  = document.getElementById('carousel-prev');
  const next  = document.getElementById('carousel-next');
  if (!track || !prev || !next) return;
  const section = track.closest('.section');
  const inners  = track.querySelectorAll('.carousel-inner');
  const count   = inners[0].children.length;
  let tween = null, aim = null; // aim : carte visée pendant l'animation des flèches

  function cardStep() {
    const card = inners[0].children[0];
    return card.getBoundingClientRect().width + parseFloat(getComputedStyle(inners[0]).columnGap);
  }

  function go(dir) {
    const anims = [...inners].flatMap(i => i.getAnimations());
    if (!anims.length) {
      track.scrollBy({ left: dir * cardStep(), behavior: 'smooth' });
      return;
    }
    const total = anims[0].effect.getTiming().duration;
    const slot  = total / count;
    const now   = anims[0].currentTime % total;
    // La carte visée s'arrête juste après le fondu du bord gauche (8 % de la largeur)
    const edge  = track.clientWidth * 0.08 / cardStep();
    const index = now / slot + edge;
    // Toujours une carte entière : la suivante (ou précédente) de celle la plus proche du bord
    aim = (aim !== null ? aim : Math.round(index)) + dir;
    let dist = ((aim - edge) * slot - now) % total; // chemin le plus court, boucle comprise
    if (dist > total / 2) dist -= total;
    if (dist < -total / 2) dist += total;
    const start = performance.now();
    const ms = 450;
    cancelAnimationFrame(tween);
    (function frame(t) {
      const p = Math.min((t - start) / ms, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const time = now + dist * eased;
      anims.forEach(a => { a.currentTime = ((time % total) + total) % total; });
      if (p < 1) tween = requestAnimationFrame(frame);
      else aim = null;
    })(start);
  }

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  // Liste au clavier : ← et → passent d'une carte à l'autre
  track.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(e.key === 'ArrowRight' ? 1 : -1);
  });

  // Pause tant que la souris est sur les flèches, ou qu'elles (ou la liste) ont le focus clavier
  const controls = prev.parentElement;
  const update = () => section.classList.toggle('carousel-hold',
    controls.matches(':hover') || !!controls.querySelector(':focus-visible') || track.matches(':focus-visible'));
  ['mouseenter', 'mouseleave', 'focusin', 'focusout'].forEach(ev => {
    controls.addEventListener(ev, () => setTimeout(update));
    track.addEventListener(ev, () => setTimeout(update));
  });
})();

// ── Points du carrousel (défilement manuel) ─────
// Visibles seulement au doigt ou avec les animations réduites (voir le CSS)
(function () {
  const track = document.getElementById('carousel-track');
  const box   = document.getElementById('carousel-dots');
  const inner = document.getElementById('carousel-inner');
  if (!track || !box || !inner) return;
  const cards = [...inner.children];
  const step = () => cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
  const dots = cards.map((card, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carousel-dot';
    b.addEventListener('click', () => track.scrollTo({ left: i * step(), behavior: 'smooth' }));
    box.appendChild(b);
    return b;
  });
  function label() {
    dots.forEach((b, i) => b.setAttribute('aria-label',
      tr('Projet ', 'Project ') + (i + 1) + tr(' : ', ': ') + cards[i].querySelector('.card-title').textContent));
  }
  label();
  langHooks.push(label);
  let ticking = false;
  function update() {
    ticking = false;
    let i = Math.round(track.scrollLeft / step());
    // Tout au bout, la dernière carte ne peut pas arriver à gauche : on force le dernier point
    if (track.scrollLeft > 0 && track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) i = cards.length - 1;
    dots.forEach((d, j) => {
      d.classList.toggle('on', j === i);
      if (j === i) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  }
  track.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

// ── Compteurs « À propos » ──────────────────────
// Les chiffres défilent de 0 à leur valeur la première fois que la section apparaît
(function () {
  const grid = document.querySelector('.stats-grid');
  if (!grid || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const nums = [...grid.querySelectorAll('.count')];
  // La valeur visée est relue à chaque image : le nombre de membres en direct peut arriver pendant l'animation
  nums.forEach(el => { if (!el.dataset.target) el.dataset.target = el.textContent; el.textContent = '0'; });
  const obs = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    obs.disconnect();
    const start = performance.now(), ms = 1400;
    (function frame(t) {
      const p = Math.min((t - start) / ms, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      nums.forEach(el => { el.textContent = Math.round(parseInt(el.dataset.target, 10) * eased); });
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }, { threshold: 0.4 });
  obs.observe(grid);
})();

// ── Card mouse-glow + inclinaison ───────────────
// Suit la souris à l'intérieur de chaque carte : position du halo et inclinaison 3D en CSS var
(function () {
  const TILT = 6; // degrés max
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width, py = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      card.style.setProperty('--ry', ((px - 0.5) * 2 * TILT).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - py) * 2 * TILT).toFixed(2) + 'deg');
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
})();

// ── Scroll : fade-up + reveal ───────────────────
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-up, .reveal').forEach(el => obs.observe(el));
})();

// ── Lien actif dans le menu ─────────────────────
// Surligne la section qui occupe le milieu de l'écran
(function () {
  const links = document.querySelectorAll('.nav-links a[data-section]');
  const bySection = {};
  links.forEach(l => { bySection[l.dataset.section] = l; });
  function setActive(id) {
    links.forEach(l => {
      const on = l.dataset.section === id;
      l.classList.toggle('active', on);
      if (on) l.setAttribute('aria-current', 'location');
      else l.removeAttribute('aria-current');
    });
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) setActive(bySection[e.target.id] ? e.target.id : null);
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main > section[id]').forEach(s => obs.observe(s));
})();

// ── Nav scroll ──────────────────────────────────
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ── Mobile menu ─────────────────────────────────
(function () {
  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('mobile-menu');
  let open = false;
  const s1 = toggle.querySelector('span:first-child');
  const s2 = toggle.querySelector('span:last-child');
  function setOpen(value) {
    open = value;
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    toggle.setAttribute('aria-expanded', String(open));
    label();
    s1.style.transform = open ? 'translateY(6.5px) rotate(45deg)' : '';
    s2.style.transform = open ? 'translateY(-6.5px) rotate(-45deg)' : '';
  }
  function label() {
    toggle.setAttribute('aria-label', open ? tr('Fermer le menu', 'Close menu') : tr('Ouvrir le menu', 'Open menu'));
  }
  label();
  langHooks.push(label);
  toggle.addEventListener('click', () => setOpen(!open));
  document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) { setOpen(false); toggle.focus(); }
  });
})();

// ── Copy Discord ────────────────────────────────
function copyDiscord(btn) {
  const pseudo = 'yoyote';
  const toast  = document.getElementById('copy-toast');
  function show(ok) {
    toast.textContent = ok ? tr('Copié\u00a0!', 'Copied!') : tr('Copie impossible. Pseudo\u00a0: ', "Couldn't copy. Username: ") + pseudo;
    toast.classList.toggle('error', !ok);
    toast.classList.add('show');
    btn.style.color = ok ? 'var(--acc)' : '';
    clearTimeout(copyDiscord.timer);
    copyDiscord.timer = setTimeout(() => {
      toast.classList.remove('show');
      btn.style.color = '';
    }, ok ? 1500 : 3500);
  }
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = pseudo;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    show(ok);
  }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(pseudo).then(() => show(true), fallback);
  } else {
    fallback();
  }
}

document.getElementById('copy-btn').addEventListener('click', e => copyDiscord(e.currentTarget));

// ── Barre de progression du défilement ──────────
(function () {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  let ticking = false;
  function update() {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// ── Wazalis en direct : membres et icône ────────
// Compte approximatif et icône actuelle fournis par Discord via l'invitation ;
// en cas d'échec, le chiffre et le logo enregistrés dans la page restent
(function () {
  if (!CONFIG.wazalisInvite) return;
  fetch('https://discord.com/api/v10/invites/' + encodeURIComponent(CONFIG.wazalisInvite) + '?with_counts=true')
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => {
      showIcon(d.guild);
      const n = d.approximate_member_count;
      if (!n) return;
      shown = n >= 100 ? Math.floor(n / 10) * 10 : n; // arrondi à la dizaine, suivi du « + »
      show();
    })
    .catch(() => {});
  // L'icône suit celle du serveur (fêtes, refonte…) ; retour au logo du site si l'image ne charge pas
  function showIcon(g) {
    if (!g || !/^\d+$/.test(g.id || '') || !/^(a_)?[0-9a-f]+$/.test(g.icon || '')) return;
    const url = 'https://cdn.discordapp.com/icons/' + g.id + '/' + g.icon + '.webp?size=96';
    document.querySelectorAll('.card-logo img[src*="logos/wazalis"]').forEach(img => {
      const fallback = img.getAttribute('src');
      img.addEventListener('error', () => { img.src = fallback; }, { once: true });
      img.src = url;
    });
  }
  let shown = null;
  function show() {
    if (shown === null) return;
    document.querySelectorAll('.wazalis-count').forEach(el => {
      if (el.dataset.target !== undefined) el.dataset.target = shown; // compteur animé : il ira jusqu'à cette valeur
      el.textContent = shown;
    });
  }
  langHooks.push(show); // le changement de langue réécrit les textes qui contiennent le chiffre
})();

// ── Discord en direct (Lanyard) ─────────────────
// Statut, photo de profil et morceau Spotify en cours. Tout ce qui vient de l'API est inséré
// avec textContent ou dans des attributs vérifiés : rien n'est interprété comme du HTML.
(function () {
  const status  = document.getElementById('discord-status');
  const spotify = document.getElementById('discord-spotify');
  const icon    = document.getElementById('contact-icon');
  if (!CONFIG.discordUserId || !status) return;
  const VERBS = { 0: ['Joue à ', 'Playing '], 1: ['En live : ', 'Streaming '], 2: ['Écoute ', 'Listening to '], 3: ['Regarde ', 'Watching '] };
  let data = null;

  function render() {
    if (!data) return;
    // « Ne pas déranger » sert juste à couper les notifications : on l'affiche comme « En ligne »
    const raw = data.discord_status === 'dnd' ? 'online' : data.discord_status;
    const state = ['online', 'idle', 'offline'].includes(raw) ? raw : 'offline';
    const labels = { online: tr('En ligne', 'Online'), idle: tr('Absent', 'Away'), offline: tr('Hors ligne', 'Offline') };
    // Spotify a son propre bloc : on ne le répète pas dans le statut
    const act = (data.activities || []).find(a => a.type in VERBS && !(a.type === 2 && data.listening_to_spotify));
    let text = labels[state];
    if (state !== 'offline' && act && act.name) text += ' · ' + tr(...VERBS[act.type]) + act.name;
    status.textContent = text;
    status.dataset.status = state;
    status.hidden = false;
    renderSpotify();
  }

  function renderSpotify() {
    const sp = data.listening_to_spotify && data.spotify;
    if (!spotify) return;
    if (!sp || !sp.song) { spotify.hidden = true; spotify.textContent = ''; progress = null; return; }
    spotify.textContent = '';
    if (typeof sp.album_art_url === 'string' && sp.album_art_url.startsWith('https://i.scdn.co/')) {
      const img = document.createElement('img');
      img.src = sp.album_art_url;
      img.alt = '';
      img.width = img.height = 36;
      img.className = 'spotify-art';
      spotify.appendChild(img);
    }
    const txt = document.createElement('div');
    txt.className = 'spotify-text';
    const lbl = document.createElement('span');
    lbl.className = 'spotify-label';
    lbl.textContent = tr('Écoute sur Spotify', 'Listening on Spotify');
    const song = document.createElement('span');
    song.className = 'spotify-song';
    song.textContent = sp.song + (sp.artist ? ' · ' + sp.artist.replace(/;/g, ',') : '');
    txt.append(lbl, song);
    const ts = sp.timestamps || {};
    if (ts.start > 0 && ts.end > ts.start) {
      const bar = document.createElement('div');
      bar.className = 'spotify-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      bar.appendChild(fill);
      const time = document.createElement('span');
      time.className = 'spotify-time';
      time.setAttribute('aria-hidden', 'true');
      txt.append(bar, time);
      progress = { start: ts.start, end: ts.end, fill, time };
      tick();
    } else progress = null;
    spotify.appendChild(txt);
    spotify.hidden = false;
  }

  // Avancement du morceau, recalculé chaque seconde à partir des horodatages Spotify
  let progress = null;
  const mmss = ms => { const t = Math.max(0, Math.round(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  function tick() {
    if (!progress) return;
    const total = progress.end - progress.start;
    const done = Math.min(Math.max(Date.now() - progress.start, 0), total);
    progress.fill.style.transform = 'scaleX(' + (done / total) + ')';
    progress.time.textContent = mmss(done) + ' / ' + mmss(total);
  }
  setInterval(() => { if (!document.hidden) tick(); }, 1000);

  // Photo de profil : carte Contact et haut de page
  const heroAvatar = document.getElementById('hero-avatar');
  function renderAvatar() {
    const u = data.discord_user || {};
    if (!/^\d+$/.test(u.id || '') || !/^(a_)?[0-9a-f]+$/.test(u.avatar || '')) return;
    const url = 'https://cdn.discordapp.com/avatars/' + u.id + '/' + u.avatar + '.webp?size=128';
    [[icon, 42], [heroAvatar, 64]].forEach(([box, size]) => {
      if (!box) return;
      let img = box.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.alt = '';
        img.width = img.height = size;
        img.addEventListener('error', () => { img.remove(); box.classList.remove('has-avatar'); });
        box.prepend(img);
      }
      if (img.getAttribute('src') !== url) img.src = url;
      box.classList.add('has-avatar');
    });
  }

  function update(d) {
    if (!d || typeof d !== 'object') return;
    data = d;
    render();
    renderAvatar();
  }

  // Temps réel : WebSocket Lanyard (mise à jour dès que le statut ou le morceau change).
  // En cas d'échec répété, on repasse à une simple requête toutes les 30 secondes.
  let polling = null, failures = 0;
  const load = () => fetch('https://api.lanyard.rest/v1/users/' + encodeURIComponent(CONFIG.discordUserId))
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(json => update(json.data))
    .catch(() => {});
  function poll() {
    if (polling) return;
    load();
    polling = setInterval(() => { if (!document.hidden) load(); }, 30000);
  }
  function connect() {
    if (!('WebSocket' in window)) return poll();
    let ws, beat = null, live = false;
    try { ws = new WebSocket('wss://api.lanyard.rest/socket'); } catch (e) { return poll(); }
    ws.addEventListener('message', e => {
      let msg;
      try { msg = JSON.parse(e.data); } catch (err) { return; }
      if (msg.op === 1 && msg.d && msg.d.heartbeat_interval) {        // Hello : on s'abonne et on garde la connexion en vie
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: CONFIG.discordUserId } }));
        clearInterval(beat);
        beat = setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({ op: 3 })); }, msg.d.heartbeat_interval);
      } else if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE')) {
        live = true;
        failures = 0;
        update(msg.d);
      }
    });
    ws.addEventListener('close', () => {
      clearInterval(beat);
      if (!live) failures++;
      if (failures >= 3) poll();
      else setTimeout(connect, live ? 2000 : 5000); // reconnexion
    });
  }
  langHooks.push(render);
  load();    // affichage immédiat, même si le WebSocket est bloqué par le réseau du visiteur
  connect();
})();

// ── Easter egg ──────────────────────────────────
// ↑ ↑ ↓ ↓ ← → ← → B A au clavier, ou 5 taps rapides sur le logo
(function () {
  const CODE = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  let pos = 0, taps = [], running = false;
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    pos = k === CODE[pos] ? pos + 1 : (k === CODE[0] ? 1 : 0);
    if (pos === CODE.length) { pos = 0; party(); }
  });
  const logo = document.querySelector('.nav-logo');
  if (logo) logo.addEventListener('click', () => {
    const now = Date.now();
    taps = taps.filter(t => now - t < 2000).concat(now);
    if (taps.length >= 5) { taps = []; party(); }
  });

  function toast() {
    const t = document.createElement('div');
    t.className = 'secret-toast';
    t.setAttribute('role', 'status');
    t.textContent = tr('Code secret trouvé. Bien joué\u00a0!', 'Secret code found. Nice one!');
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2600);
  }

  function party() {
    if (running) return;
    running = true;
    toast();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setTimeout(() => { running = false; }, 3000); return; }
    const c = document.createElement('canvas');
    c.className = 'confetti';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(document.documentElement);
    const colors = [css.getPropertyValue('--acc').trim() || '#f97316', css.getPropertyValue('--text').trim() || '#f5f0eb', '#fb923c', '#fdba74'];
    const bits = [];
    for (let i = 0; i < 180; i++) {
      const left = i % 2 === 0; // deux canons, en bas à gauche et à droite
      const a = (left ? -1 : -Math.PI + 1) + (Math.random() - 0.5) * 0.7 - (left ? 0.3 : -0.3);
      const v = 12 + Math.random() * 10;
      bits.push({
        x: left ? 0 : W, y: H, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
        w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: colors[i % colors.length],
      });
    }
    const start = performance.now();
    (function frame(t) {
      const age = (t - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, Math.min(1, 3.2 - age));
      for (const b of bits) {
        b.vy += 0.35; b.vx *= 0.99; b.vy *= 0.99;
        b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save();
        ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.fillStyle = b.c;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.r * 2))); // effet de rotation 3D
        ctx.restore();
      }
      if (age < 3.2) requestAnimationFrame(frame);
      else { c.remove(); running = false; }
    })(start);
  }
})();

// ── Footer year ─────────────────────────────────
document.getElementById('year').textContent = new Date().getFullYear();
