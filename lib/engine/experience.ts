// @ts-nocheck
/* =========================================================
   WAREHOUSE GYM — cinematic experience engine
   Ported verbatim from the original vanilla build. Self-initialises
   on import and is loaded client-side only (see CinematicEngine.tsx),
   so all window/document access runs after the DOM is mounted.
   ========================================================= */
import Lenis from 'lenis';

/* =========================================================
   WAREHOUSE GYM — cinematic experience engine
   - 480-frame scroll-scrubbed canvas sequence (no frame skipping)
   - Lenis smooth scroll, custom scroll-linked animation system
   - split text, reveals, parallax, magnetic cursor, interactive locations
   ========================================================= */

const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_TOUCH = window.matchMedia('(hover: none)').matches;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
// smooth in/out remap for cross-fading beats
const range = (v, inA, inB, outA = 0, outB = 1) => clamp((v - inA) / (inB - inA)) * (outB - outA) + outA;

/* ============================================================
   1. IMAGE SEQUENCE — the cinematic hero
   ============================================================ */
const SEQ = {
  total: 480,
  path: (i) => encodeURI(`/frame/frame (${i}).webp`),
  images: [],
  loaded: [],
  loadedCount: 0,
  ready: false,
};

function preloadSequence(onProgress, onReady) {
  for (let i = 0; i < SEQ.total; i++) {
    SEQ.images[i] = null;
    SEQ.loaded[i] = false;
  }

  let cursor = 0;
  const CONCURRENCY = IS_TOUCH ? 8 : 16;
  let active = 0;
  let done = false;

  const settle = () => {
    SEQ.loadedCount++;
    onProgress(SEQ.loadedCount / SEQ.total);
    if (SEQ.loadedCount >= SEQ.total && !done) {
      done = true;
      SEQ.ready = true;
      onReady();
    } else {
      pump();
    }
  };

  const loadOne = (index) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      SEQ.images[index] = img;
      SEQ.loaded[index] = true;
      active--;
      // decode where possible for jank-free first draw
      if (img.decode) { img.decode().then(settle).catch(settle); }
      else settle();
    };
    img.onerror = () => { active--; settle(); };
    img.src = SEQ.path(index + 1);
  };

  const pump = () => {
    while (active < CONCURRENCY && cursor < SEQ.total) {
      active++;
      loadOne(cursor++);
    }
  };
  pump();
}

/* nearest already-loaded frame (fallback so we never draw blank) */
function nearestLoaded(index) {
  if (SEQ.loaded[index]) return SEQ.images[index];
  for (let d = 1; d < SEQ.total; d++) {
    if (SEQ.loaded[index - d]) return SEQ.images[index - d];
    if (SEQ.loaded[index + d]) return SEQ.images[index + d];
  }
  return null;
}

/* ============================================================
   2. HERO CANVAS RENDERER
   ============================================================ */
const canvas = document.getElementById('sequence');
const ctx = canvas.getContext('2d', { alpha: false });
let cw = 0, ch = 0, dpr = 1;
let drawnIndex = -1;

function sizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  cw = window.innerWidth;
  ch = window.innerHeight;
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  canvas.style.width = cw + 'px';
  canvas.style.height = ch + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawnIndex = -1; // force redraw
}

function drawFrame(index) {
  const img = SEQ.loaded[index] ? SEQ.images[index] : nearestLoaded(index);
  if (!img) return;
  const iw = img.naturalWidth || 1280;
  const ih = img.naturalHeight || 720;
  const scale = Math.max(cw / iw, ch / ih);
  const w = iw * scale;
  const h = ih * scale;
  const x = (cw - w) * 0.5;
  const y = (ch - h) * 0.5;
  ctx.drawImage(img, x, y, w, h);
  drawnIndex = index;
}

/* ============================================================
   3. HERO STATE — progress → frame + overlay beats
   ============================================================ */
const hero = document.getElementById('hero');
const beats = [...document.querySelectorAll('.beat')];
const frameNumEl = document.getElementById('frameNum');
const frameBarEl = document.getElementById('frameBar');
const scrollcue = document.getElementById('scrollcue');

let heroProgress = 0;      // 0..1 target from scroll
let idxCurrent = 0;        // smoothed frame index

// beat visibility windows [inStart, inEnd, outStart, outEnd] + drift
const BEAT_WINDOWS = [
  { in: [-0.02, 0.0], out: [0.14, 0.22], drift: -60 },
  { in: [0.24, 0.31], out: [0.40, 0.47], drift: -50 },
  { in: [0.50, 0.57], out: [0.66, 0.73], drift: -50 },
  { in: [0.79, 0.86], out: [1.01, 1.02], drift: -40 },
];

function computeHeroProgress() {
  if (RM) { heroProgress = 0; return; }
  const rect = hero.getBoundingClientRect();
  const scrollable = hero.offsetHeight - window.innerHeight;
  heroProgress = clamp((-rect.top) / scrollable);
}

function updateBeats() {
  beats.forEach((beat, i) => {
    const w = BEAT_WINDOWS[i];
    if (!w) return;
    const appear = range(heroProgress, w.in[0], w.in[1]);
    const disappear = 1 - range(heroProgress, w.out[0], w.out[1]);
    const vis = Math.min(appear, disappear);
    beat.style.opacity = vis.toFixed(3);
    const local = range(heroProgress, w.in[0], w.out[1]);
    beat.style.transform = `translateY(${lerp(w.drift, -w.drift, local)}px)`;
    // trigger the split reveal once it becomes visible
    const split = beat.querySelector('.split');
    if (split) {
      if (vis > 0.35) split.classList.add('is-in');
      else if (vis <= 0.02) split.classList.remove('is-in');
    }
  });
}

function updateSequence() {
  // smooth the frame index for a silky scrub while showing every frame when slow
  const target = heroProgress * (SEQ.total - 1);
  idxCurrent = lerp(idxCurrent, target, RM ? 1 : 0.2);
  let idx = Math.round(idxCurrent);
  idx = clamp(idx, 0, SEQ.total - 1);
  if (idx !== drawnIndex) drawFrame(idx);

  // progress UI
  if (frameNumEl) frameNumEl.textContent = String(idx + 1).padStart(3, '0');
  if (frameBarEl) frameBarEl.style.width = (heroProgress * 100).toFixed(1) + '%';

  if (scrollcue) scrollcue.classList.toggle('is-gone', heroProgress > 0.015);
}

/* ============================================================
   4. SPLIT TEXT
   ============================================================ */
function splitChars(el) {
  const frag = document.createDocumentFragment();
  let count = 0;
  // group chars into non-breaking word wrappers so text never breaks mid-word
  const addWord = (text, target) => {
    const parts = text.split(/(\s+)/);
    parts.forEach((p) => {
      if (p === '') return;
      if (/^\s+$/.test(p)) { target.appendChild(document.createTextNode(' ')); return; }
      const wrap = document.createElement('span');
      wrap.className = 'char-word';
      for (const ch of p) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch;
        span.style.transitionDelay = (count * 0.018) + 's';
        count++;
        wrap.appendChild(span);
      }
      target.appendChild(wrap);
    });
  };
  const walk = (node, target) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        addWord(child.textContent.replace(/\n/g, ' '), target);
      } else if (child.nodeName === 'BR') {
        target.appendChild(document.createElement('br'));
      } else if (child.nodeType === 1) {
        const clone = document.createElement(child.nodeName.toLowerCase());
        if (child.className) clone.className = child.className;
        walk(child, clone);
        target.appendChild(clone);
      }
    });
  };
  walk(el, frag);
  el.innerHTML = '';
  el.appendChild(frag);
}

function splitWords(el) {
  const frag = document.createDocumentFragment();
  let count = 0;
  const makeWord = (text, target) => {
    const parts = text.split(/(\s+)/);
    parts.forEach((p) => {
      if (p === '') return;
      if (/^\s+$/.test(p)) { target.appendChild(document.createTextNode(' ')); return; }
      const word = document.createElement('span');
      word.className = 'word';
      const inner = document.createElement('i');
      inner.textContent = p;
      inner.style.transitionDelay = (count * 0.05) + 's';
      count++;
      word.appendChild(inner);
      target.appendChild(word);
    });
  };
  const walk = (node, target) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) makeWord(child.textContent, target);
      else if (child.nodeName === 'BR') target.appendChild(document.createElement('br'));
      else if (child.nodeType === 1) {
        const clone = document.createElement(child.nodeName.toLowerCase());
        if (child.className) clone.className = child.className;
        walk(child, clone);
        target.appendChild(clone);
      }
    });
  };
  walk(el, frag);
  el.innerHTML = '';
  el.appendChild(frag);
}

function splitLines(el) {
  // tokenise into words + explicit breaks
  const tokens = [];
  el.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      child.textContent.split(/\s+/).filter(Boolean).forEach((w) => tokens.push({ t: 'w', v: w }));
    } else if (child.nodeName === 'BR') {
      tokens.push({ t: 'br' });
    } else if (child.nodeType === 1) {
      child.textContent.split(/\s+/).filter(Boolean).forEach((w) => tokens.push({ t: 'w', v: w }));
      tokens.push({ t: 'br' });
    }
  });

  // measure by laying out temp spans
  el.innerHTML = '';
  const measures = [];
  tokens.forEach((tk) => {
    if (tk.t === 'br') { el.appendChild(document.createElement('br')); measures.push({ br: true }); return; }
    const s = document.createElement('span');
    s.textContent = tk.v + ' ';
    s.style.display = 'inline';
    el.appendChild(s);
    measures.push({ el: s, v: tk.v });
  });

  // group by offsetTop
  const lines = [];
  let cur = [];
  let lastTop = null;
  measures.forEach((m) => {
    if (m.br) { if (cur.length) lines.push(cur); cur = []; lastTop = null; return; }
    const top = m.el.offsetTop;
    if (lastTop === null) lastTop = top;
    if (top !== lastTop) { if (cur.length) lines.push(cur); cur = []; lastTop = top; }
    cur.push(m.v);
  });
  if (cur.length) lines.push(cur);

  // rebuild as masked lines
  el.innerHTML = '';
  lines.forEach((words, i) => {
    const line = document.createElement('span');
    line.className = 'line';
    const inner = document.createElement('i');
    inner.textContent = words.join(' ');
    inner.style.transitionDelay = (i * 0.09) + 's';
    line.appendChild(inner);
    el.appendChild(line);
  });
}

const splitStore = new Map();
function initSplits() {
  document.querySelectorAll('.split').forEach((el) => {
    if (!splitStore.has(el)) splitStore.set(el, el.innerHTML);
    else el.innerHTML = splitStore.get(el); // restore before a re-split (e.g. on resize)
    const mode = el.dataset.split || 'words';
    try {
      if (mode === 'chars') splitChars(el);
      else if (mode === 'lines') splitLines(el);
      else splitWords(el);
    } catch (e) { /* keep raw text on any failure */ }
  });
}

/* keep already-visible splits revealed after a re-split */
function markVisibleSplits() {
  const vh = window.innerHeight;
  document.querySelectorAll('.split[data-reveal]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.9 && r.bottom > 0) el.classList.add('is-in');
  });
}

/* ============================================================
   5. REVEALS + COUNTERS (IntersectionObserver)
   ============================================================ */
function initReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-in');
      if (el.classList.contains('reveal')) el.classList.add('is-in');
      if (el.dataset.count !== undefined) animateCount(el);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal, .split[data-reveal], [data-count]').forEach((el) => io.observe(el));
}

function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const dur = 1500;
  const start = performance.now();
  const tick = (now) => {
    const t = clamp((now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ============================================================
   6. LAZY IMAGES
   ============================================================ */
function initLazyImages() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
      io.unobserve(img);
    });
  }, { rootMargin: '400px 0px' });
  document.querySelectorAll('img[data-src]').forEach((img) => io.observe(img));
}

/* ============================================================
   7. PARALLAX (runs in rAF)
   ============================================================ */
let parallaxEls = [];
function initParallax() {
  parallaxEls = [...document.querySelectorAll('[data-parallax]')].map((el) => ({
    el,
    factor: parseFloat(el.dataset.parallax) || 0.1,
  }));
}
function updateParallax() {
  if (RM) return;
  const vh = window.innerHeight;
  for (const p of parallaxEls) {
    const rect = p.el.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > vh + 200) continue;
    const centre = rect.top + rect.height / 2;
    const off = (centre - vh / 2) / vh; // -0.5..0.5-ish
    const img = p.el.querySelector('img') || p.el;
    img.style.transform = `translate3d(0, ${(-off * p.factor * 100).toFixed(2)}px, 0)`;
  }
}

/* ============================================================
   8. MARQUEE
   ============================================================ */
let marquees = [];
function initMarquee() {
  marquees = [...document.querySelectorAll('[data-marquee]')].map((el) => ({ el, x: 0, w: 0 }));
  marquees.forEach((m) => { m.w = m.el.scrollWidth / 2; });
}
function updateMarquee(dt, vel) {
  if (RM) return;
  for (const m of marquees) {
    m.x -= (0.4 + Math.abs(vel) * 0.05) * dt * 0.06;
    if (m.w && -m.x >= m.w) m.x += m.w;
    m.el.style.transform = `translate3d(${m.x.toFixed(2)}px,0,0)`;
  }
}

/* ============================================================
   9. HUD — adaptive header + chapter indicator
   ============================================================ */
function initHeader() {
  const hud = document.getElementById('hud');
  const chapterIdx = document.getElementById('chapterIdx');
  const chapterName = document.getElementById('chapterName');
  const chapters = [
    { id: 'top', idx: '00', name: 'Prologue' },
    { id: 'story', idx: '01', name: 'The Story' },
    { id: 'training', idx: '02', name: 'Coaching' },
    { id: 'classes', idx: '03', name: 'Classes' },
    { id: 'forge', idx: '04', name: 'The Ethos' },
    { id: 'locations', idx: '05', name: 'Locations' },
    { id: 'shop', idx: '06', name: 'The Shop' },
    { id: 'voucher', idx: '07', name: 'Gift' },
    { id: 'join', idx: '08', name: 'Join' },
    { id: 'footer', idx: '09', name: 'Warehouse' },
  ].map((c) => ({ ...c, el: document.getElementById(c.id) })).filter((c) => c.el);

  let lastY = 0, cur = -1;
  return (y) => {
    hud.classList.toggle('is-solid', y > window.innerHeight * 0.5);
    // adaptive: lift away on scroll-down, return on scroll-up
    if (y > window.innerHeight * 0.85) hud.classList.toggle('is-hidden', y > lastY + 6);
    else hud.classList.remove('is-hidden');
    lastY = y;

    // chapter — last section whose top passed the upper third
    const mid = y + window.innerHeight * 0.32;
    let ci = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (chapters[i].el.getBoundingClientRect().top + y <= mid) ci = i;
    }
    if (ci !== cur) {
      cur = ci;
      if (chapterIdx) chapterIdx.textContent = chapters[ci].idx;
      if (chapterName) {
        chapterName.textContent = chapters[ci].name;
        chapterName.classList.remove('flip'); void chapterName.offsetWidth; chapterName.classList.add('flip');
      }
    }
  };
}

/* ============================================================
   10. MOBILE MENU
   ============================================================ */
function initMenu(lenis) {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('menu');
  const links = menu.querySelectorAll('.menu__link');
  const label = toggle.querySelector('.hud__menu-label');
  const close = () => {
    document.body.classList.remove('menu-open');
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    if (label) label.textContent = label.dataset.open;
    if (lenis) lenis.start();
  };
  const open = () => {
    document.body.classList.add('menu-open');
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    if (label) label.textContent = label.dataset.close;
    if (lenis) lenis.stop();
  };
  toggle.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) close(); else open();
  });
  links.forEach((l) => l.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) close(); });
}

/* ============================================================
   11. MAGNETIC BUTTONS
   ============================================================ */
function initMagnetic() {
  if (IS_TOUCH || RM) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = 0.35;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${mx * strength}px, ${my * strength}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
      el.style.transform = 'translate(0,0)';
      setTimeout(() => { el.style.transition = ''; }, 600);
    });
  });
}

/* ============================================================
   12. LOCATIONS — immersive explorer (with abstract UAE map)
   ============================================================ */
const LOCATIONS = [
  { name: 'Al Quoz', code: 'ALQ', region: 'Dubai', email: 'alquoz@whgym.com', tel: '+97142095338', phone: '04 209 5338', img: '/images/73.webp', lat: 25.130, lng: 55.230, blurb: 'The unrivalled OG of fitness where our legacy began — the largest CrossFit community, iconic graffiti and a dynamic co-working space.' },
  { name: 'Al Quoz Ladies', code: 'ALQ-L', region: 'Dubai', email: 'alquoz@whgym.com', tel: '+97142095338', phone: '04 209 5338', img: '/images/94.webp', lat: 25.127, lng: 55.235, blurb: 'The ultimate women’s sanctuary — top-tier machinery and an extensive lifting rig, wrapped in the iconic Warehouse music and graffiti.' },
  { name: 'DIFC', code: 'DIFC', region: 'Dubai', email: 'difc@whgym.com', tel: '+97142095335', phone: '04 209 5335', img: '/images/112.webp', lat: 25.214, lng: 55.281, blurb: 'A visual masterpiece in the financial district. CrossFit affiliated, home to our exclusive 40Hard class and ice baths.' },
  { name: 'Jumeirah Park', code: 'JP', region: 'Dubai', email: 'jpark@whgym.com', tel: '+97142095340', phone: '04 209 5340', img: '/images/104.webp', lat: 25.048, lng: 55.192, blurb: 'The epitome of wellness — an Olympic-sized pool, top-tier recovery, diverse studios and a café built for coworking.' },
  { name: 'Yas Bay', code: 'YAS', region: 'Abu Dhabi', email: 'yasbay@whgym.com', tel: '+97142095342', phone: '04 209 5342', img: '/images/106.webp', lat: 24.465, lng: 54.604, blurb: 'Our first Abu Dhabi home, overlooking the stunning Yas Bay marina with unforgettable design and world-class equipment.' },
  { name: 'Yas Bay Ladies', code: 'YAS-L', region: 'Abu Dhabi', email: 'yasladies@whgym.com', tel: '+97142095344', phone: '04 209 5344', img: '/images/97.webp', lat: 24.468, lng: 54.608, blurb: 'A ladies-only space for privacy, vitality and progress — private recovery suites, IR saunas and ice baths.' },
  { name: 'Springs Souk', code: 'SPG', region: 'Dubai', email: 'springs@whgym.com', tel: '+97142095339', phone: '04 209 5339', img: '/images/89.webp', lat: 25.070, lng: 55.190, blurb: 'A boutique gym with minimalist design, low lighting and iconic graffiti — yoga, pilates, a Blackbox studio and kids classes.' },
  { name: 'Al Khawaneej', code: 'KHJ', region: 'Dubai', email: 'khj@whgym.com', tel: '+97142095334', phone: '04 209 5334', img: '/images/75.webp', lat: 25.203, lng: 55.451, blurb: 'Community-first training in the heart of Al Khawaneej.' },
  { name: 'Al Khawaneej Ladies', code: 'KHJ-L', region: 'Dubai', email: 'khj@whgym.com', tel: '+97142095343', phone: '04 209 5343', img: '/images/54.webp', lat: 25.206, lng: 55.455, blurb: 'A dedicated ladies space carrying the full Warehouse energy.' },
  { name: 'IBN Battuta Mall', code: 'IBN', region: 'Dubai', email: 'ibn@whgym.com', tel: '+97142095341', phone: '04 209 5341', img: '/images/52.webp', lat: 25.045, lng: 55.118, blurb: 'Big-box training inside one of Dubai’s most iconic malls.' },
  { name: 'Business Bay', code: 'O14', region: 'Dubai', email: 'o14@whgym.com', tel: '+97142095337', phone: '04 209 5337', img: '/images/31.webp', lat: 25.186, lng: 55.263, blurb: 'Set along the canal inside the iconic Cheddar Cheese tower — Burj Khalifa views, a boxing room and a CrossFit box.' },
  { name: 'Dubai Science Park', code: 'DSP', region: 'Dubai', email: 'dsp@whgym.com', tel: '+97142095345', phone: '04 209 5345', img: '/images/42.webp', lat: 25.100, lng: 55.243, blurb: 'Our largest gym — 50,000 sq ft blending training with a revolutionary co-working space, creative suites and a podcast room.' },
  { name: 'Al Barsha Ladies', code: 'ABL', region: 'Dubai', email: 'abl@whgym.com', tel: '+97142095346', phone: '04 209 5346', img: '/images/29.webp', lat: 25.112, lng: 55.201, blurb: 'A premium ladies-only destination in Al Barsha.' },
  { name: 'Emirates Towers', code: 'ET', region: 'Dubai', email: 'emt@whgym.com', tel: '+97142095347', phone: '04 209 5347', img: '/images/143.webp', lat: 25.217, lng: 55.283, blurb: 'Now open in the heart of Dubai’s landmark towers.', tag: 'New' },
  { name: 'Sheikha Fatima Park', code: 'SFP', region: 'Abu Dhabi', email: 'sfp@whgym.com', tel: '+97142095348', phone: '04 209 5348', img: '/images/123.webp', lat: 24.470, lng: 54.611, blurb: 'The full Warehouse experience in the heart of the capital, inside one of Abu Dhabi’s most vibrant parks.' },
  { name: 'First Avenue Mall', code: 'FAM', region: 'Dubai', email: 'info@whgym.com', tel: '+97143232323', phone: '04 323 2323', img: '/images/131.webp', lat: 25.030, lng: 55.100, blurb: 'The next chapter — coming soon.', tag: 'Soon' },
];

function initLocations() {
  const section = document.querySelector('[data-explorer]');
  if (!section) return;
  const bg = section.querySelector('[data-exp-bg]');
  const plot = section.querySelector('[data-exp-plot]');
  const linesSvg = section.querySelector('[data-exp-lines]');
  const nameEl = section.querySelector('[data-exp-name]');
  const regionEl = section.querySelector('[data-exp-region]');
  const blurbEl = section.querySelector('[data-exp-blurb]');
  const coordsEl = section.querySelector('[data-exp-coords]');
  const emirateEl = section.querySelector('[data-exp-emirate]');
  const mailEl = section.querySelector('[data-exp-mail]');
  const mailT = section.querySelector('[data-exp-mail-t]');
  const telEl = section.querySelector('[data-exp-tel]');
  const telT = section.querySelector('[data-exp-tel-t]');
  const idxEl = section.querySelector('[data-exp-idx]');
  const totEl = section.querySelector('[data-exp-tot]');
  const barEl = section.querySelector('[data-exp-bar]');
  const info = section.querySelector('.explorer__info');
  const ghostEl = section.querySelector('[data-exp-ghost]');
  const regionCountEl = section.querySelector('[data-exp-region-count]');

  const n = LOCATIONS.length;
  if (totEl) totEl.textContent = String(n);

  // per-region tallies for the atlas footer
  const regionTally = LOCATIONS.reduce((m, l) => (m[l.region] = (m[l.region] || 0) + 1, m), {});

  // normalise real coordinates into the abstract plot (0..100), with a soft
  // padding so points never kiss the edges of the constellation field
  const lats = LOCATIONS.map((l) => l.lat), lngs = LOCATIONS.map((l) => l.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const px = 12, py = 14;
  const mapX = (l) => px + (100 - 2 * px) * (l.lng - minLng) / (maxLng - minLng || 1);
  const mapY = (l) => py + (100 - 2 * py) * (1 - (l.lat - minLat) / (maxLat - minLat || 1));
  const pt = LOCATIONS.map((l) => ({ x: mapX(l), y: mapY(l) }));

  // build background layers + constellation nodes
  const layers = [], dots = [];
  LOCATIONS.forEach((loc, i) => {
    const layer = document.createElement('div');
    layer.className = 'explorer__layer';
    layer.style.backgroundImage = `url('${loc.img}')`;
    if (i === 0) layer.classList.add('is-active');
    bg.appendChild(layer);
    layers.push(layer);

    const dot = document.createElement('button');
    dot.className = 'explorer__dot' + (loc.tag === 'Soon' ? ' is-soon' : '');
    dot.style.left = pt[i].x + '%';
    dot.style.top = pt[i].y + '%';
    dot.setAttribute('aria-label', loc.name);
    dot.innerHTML = `<i></i><span class="explorer__dot-label">${loc.code}</span>`;
    plot.appendChild(dot);
    dots.push(dot);
    dot.addEventListener('mouseenter', () => { if (!IS_TOUCH) setActive(i); });
    dot.addEventListener('click', () => setActive(i));
  });

  // faint route through every point (static structure) + curved rays that
  // draw out from the active node to its nearest neighbours on each switch
  const rays = [];
  if (linesSvg) {
    linesSvg.setAttribute('viewBox', '0 0 100 100');
    const pts = pt.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', pts);
    poly.setAttribute('class', 'explorer__route');
    linesSvg.appendChild(poly);
    for (let i = 0; i < n; i++) {
      const ln = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      ln.setAttribute('class', 'explorer__ray');
      linesSvg.appendChild(ln);
      rays.push(ln);
    }
  }

  let active = -1;
  function setActive(i) {
    if (i === active) return;
    active = i;
    const loc = LOCATIONS[i];
    layers.forEach((l, k) => l.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i));

    // curved rays from the active node — they fade in radiating outward
    // (nearer homes brighter + sooner) so the network feels alive on every jump
    const a = pt[i];
    const dists = pt.map((p) => Math.hypot(p.x - a.x, p.y - a.y));
    const maxD = Math.max(...dists) || 1;
    rays.forEach((ln, k) => {
      if (k === i) { ln.style.opacity = '0'; return; }
      const b = pt[k];
      // arc: bow the control point perpendicular to the a→b chord
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const dx = b.x - a.x, dy = b.y - a.y;
      const cx = mx - dy * 0.16, cy = my + dx * 0.16;
      const d = `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
      ln.setAttribute('d', d);
      const dn = dists[k] / maxD;
      const op = (0.5 - 0.4 * dn).toFixed(3); // near = bold, far = faint
      // retrigger the staggered fade
      ln.style.transition = 'none';
      ln.style.opacity = '0';
      void ln.getBoundingClientRect();
      ln.style.transition = '';
      ln.style.transitionDelay = (dn * 0.35).toFixed(3) + 's';
      ln.style.opacity = op;
    });

    // editorial swap — retrigger the line-by-line reveal
    if (info) { info.classList.remove('is-swap'); void info.offsetWidth; info.classList.add('is-swap'); }
    if (ghostEl) {
      ghostEl.classList.remove('is-swap'); void ghostEl.offsetWidth;
      ghostEl.textContent = loc.name; ghostEl.classList.add('is-swap');
    }
    if (nameEl) nameEl.textContent = loc.name;
    if (regionEl) regionEl.textContent = loc.tag ? `${loc.region} · ${loc.tag}` : loc.region;
    if (emirateEl) emirateEl.textContent = loc.region;
    if (regionCountEl) regionCountEl.textContent = `${regionTally[loc.region]} in ${loc.region}`;
    if (blurbEl) blurbEl.textContent = loc.blurb;
    if (coordsEl) coordsEl.textContent = `${loc.lat.toFixed(3)}°N · ${loc.lng.toFixed(3)}°E`;
    if (mailEl) { mailEl.href = `mailto:${loc.email}`; if (mailT) mailT.textContent = loc.email; }
    if (telEl) { telEl.href = `tel:${loc.tel}`; if (telT) telT.textContent = loc.phone; }
    if (idxEl) idxEl.textContent = String(i + 1).padStart(2, '0');
    if (barEl) barEl.style.transform = `scaleX(${(i + 1) / n})`;
  }
  const step = (dir) => setActive((active + dir + n) % n);

  // controls
  const prev = section.querySelector('[data-exp-prev]');
  const next = section.querySelector('[data-exp-next]');
  if (prev) prev.addEventListener('click', () => step(-1));
  if (next) next.addEventListener('click', () => step(1));
  window.addEventListener('keydown', (e) => {
    const r = section.getBoundingClientRect();
    if (r.top > window.innerHeight || r.bottom < 0) return;
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  // drag the atlas to travel — horizontal-dominant gestures step through homes,
  // without hijacking vertical scroll
  if (plot) {
    let down = false, sx = 0, sy = 0, locked = false;
    plot.addEventListener('pointerdown', (e) => { down = true; locked = false; sx = e.clientX; sy = e.clientY; });
    plot.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!locked) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; locked = Math.abs(dx) > Math.abs(dy); if (!locked) { down = false; return; } }
      if (Math.abs(dx) >= 64) { step(dx > 0 ? -1 : 1); sx = e.clientX; sy = e.clientY; }
    });
    const up = () => { down = false; };
    plot.addEventListener('pointerup', up);
    plot.addEventListener('pointercancel', up);
    plot.addEventListener('pointerleave', up);
  }

  // layered depth parallax from pointer — imagery, ghost type and atlas each
  // move on their own plane (uses `translate` so ken-burns/swap transforms stay intact)
  if (!IS_TOUCH && !RM) {
    let rafPending = false, mx = 0, my = 0;
    const atlas = section.querySelector('[data-exp-atlas]');
    section.addEventListener('pointermove', (e) => {
      const r = section.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          if (bg) bg.style.translate = `${(-mx * 30).toFixed(1)}px ${(-my * 22).toFixed(1)}px`;
          if (ghostEl) ghostEl.style.translate = `${(mx * 26).toFixed(1)}px ${(my * 16).toFixed(1)}px`;
          if (atlas) atlas.style.translate = `${(-mx * 14).toFixed(1)}px ${(-my * 10).toFixed(1)}px`;
        });
      }
    });
  }

  setActive(0);
}

/* ============================================================
   13. CINEMATIC PINNED SCENES — reusable film-scene engine
   drives Story, Coaching and Classes: scroll = camera / scene cuts
   ============================================================ */
class CineSection {
  constructor(section) {
    this.section = section;
    this.stage = section.querySelector('.cine__stage');
    this.bg = section.querySelector('[data-cine-bg]');
    this.layers = [...section.querySelectorAll('.cine__layer')];
    this.scenes = [...section.querySelectorAll('.cine-scene')];
    this.splits = this.scenes.map((s) => s.querySelector('.split'));
    this.content = section.querySelector('[data-cine-parallax]');
    this.bar = section.querySelector('[data-cine-bar]');
    this.idxEl = section.querySelector('[data-cine-idx]');
    this.totEl = section.querySelector('[data-cine-tot]');
    this.spot = section.querySelector('.cine__spot');
    this.n = this.scenes.length;
    this.sceneVh = parseFloat(section.dataset.sceneVh) || 100;
    this.video = section.querySelector('[data-cine-video]');
    this.videoLayer = this.video ? this.layers.findIndex((l) => l.contains(this.video)) : -1;
    this.active = -1;
    this.tilt = { x: 0, y: 0, cx: 0, cy: 0 };
    this.hasTilt = this.stage.hasAttribute('data-cine-tilt');

    if (this.totEl) this.totEl.textContent = String(this.n).padStart(2, '0');

    const dotsWrap = section.querySelector('[data-cine-dots]');
    if (dotsWrap) {
      for (let i = 0; i < this.n; i++) dotsWrap.appendChild(document.createElement('span'));
      this.dots = [...dotsWrap.children];
    }

    // spotlight follows the current scene side (left/right coaches)
    this.spotSides = this.scenes.map((s) => (s.classList.contains('coach--right') ? '66%' : '38%'));

    this.setHeight();

    if (this.hasTilt && !IS_TOUCH && !RM) {
      this.stage.addEventListener('pointermove', (e) => {
        const r = this.stage.getBoundingClientRect();
        this.tilt.x = (e.clientX - r.left) / r.width - 0.5;
        this.tilt.y = (e.clientY - r.top) / r.height - 0.5;
      }, { passive: true });
      this.stage.addEventListener('pointerleave', () => { this.tilt.x = 0; this.tilt.y = 0; });
    }
  }

  setHeight() { this.section.style.height = (this.n * this.sceneVh) + 'vh'; }

  update() {
    const rect = this.section.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) {
      if (this.video && !this.video.paused) this.video.pause();
      return;
    }
    const scrollable = this.section.offsetHeight - vh;
    const p = clamp((-rect.top) / scrollable);
    const raw = clamp(p * this.n, 0, this.n - 0.0001);
    const k = Math.floor(raw);
    const frac = raw - k;
    const fadeStart = 0.72;

    // backgrounds: hard-hold current, dissolve to next near the seam + slow ken-burns
    this.layers.forEach((l, i) => {
      let op = 0, scale = 1.12;
      if (i === k) { op = 1; scale = 1.12 - frac * 0.09; }
      else if (i === k + 1 && frac > fadeStart) { op = (frac - fadeStart) / (1 - fadeStart); }
      l.style.opacity = op.toFixed(3);
      l.style.transform = `scale(${scale.toFixed(4)})`;
      l.style.zIndex = i === k ? 1 : (i === k + 1 ? 2 : 0);
    });

    // scene text: cross-fade + gentle vertical drift
    this.scenes.forEach((s, i) => {
      let op = 0, y = 42;
      if (i === k) { op = 1 - clamp((frac - fadeStart) / (1 - fadeStart)); y = lerp(18, -26, frac); }
      else if (i === k + 1 && frac > fadeStart) { const t = (frac - fadeStart) / (1 - fadeStart); op = t; y = lerp(42, 18, t); }
      s.style.opacity = op.toFixed(3);
      s.style.transform = `translateY(${y.toFixed(1)}px)`;
      if (op > 0.4) { s.classList.add('is-in'); if (this.splits[i]) this.splits[i].classList.add('is-in'); }
    });

    const activeIdx = frac > fadeStart ? Math.min(k + 1, this.n - 1) : k;
    if (activeIdx !== this.active) {
      this.active = activeIdx;
      if (this.idxEl) this.idxEl.textContent = String(activeIdx + 1).padStart(2, '0');
      if (this.dots) this.dots.forEach((d, i) => d.classList.toggle('is-on', i === activeIdx));
      if (this.spot) this.spot.style.setProperty('--sx', this.spotSides[activeIdx] || '40%');
    }
    if (this.bar) this.bar.style.transform = `scaleX(${p.toFixed(3)})`;

    if (this.video) {
      const vis = (this.videoLayer === k) || (this.videoLayer === k + 1 && frac > fadeStart);
      if (vis) { if (this.video.paused) this.video.play().catch(() => {}); }
      else if (!this.video.paused) this.video.pause();
    }
  }

  tiltUpdate() {
    if (RM || IS_TOUCH || !this.hasTilt) return;
    const rect = this.section.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    this.tilt.cx = lerp(this.tilt.cx, this.tilt.x, 0.07);
    this.tilt.cy = lerp(this.tilt.cy, this.tilt.y, 0.07);
    if (this.bg) this.bg.style.transform = `translate3d(${(-this.tilt.cx * 26).toFixed(2)}px, ${(-this.tilt.cy * 20).toFixed(2)}px, 0)`;
    if (this.content) this.content.style.transform = `translate3d(${(this.tilt.cx * 16).toFixed(2)}px, ${(this.tilt.cy * 12).toFixed(2)}px, 0)`;
  }
}

let cineSections = [];
function initCine() {
  cineSections = [...document.querySelectorAll('[data-cine]')].map((s) => new CineSection(s));
}
function updateCine() { for (const c of cineSections) c.update(); }
function updateCineTilt() { for (const c of cineSections) c.tiltUpdate(); }
function resizeCine() { for (const c of cineSections) c.setHeight(); }

/* ============================================================
   13b. STORY — horizontal documentary timeline
   vertical scroll drives a horizontal camera pan with fg/mg/bg parallax
   ============================================================ */
class StoryReel {
  constructor(section) {
    this.section = section;
    this.track = section.querySelector('[data-reel-track]');
    this.panels = [...section.querySelectorAll('.reel__panel')];
    this.imgs = this.panels.map((p) => p.querySelector('[data-reel-img]'));
    this.ghosts = this.panels.map((p) => p.querySelector('[data-reel-ghost]'));
    this.captions = this.panels.map((p) => p.querySelector('.reel__caption'));
    this.splits = this.panels.map((p) => p.querySelector('.split'));
    this.bar = section.querySelector('[data-reel-bar]');
    this.n = this.panels.length;
    this.panelVh = parseFloat(section.dataset.panelVh) || 110;
    this.active = -1;

    const mk = section.querySelector('[data-reel-markers]');
    this.markers = [];
    if (mk) this.panels.forEach((p) => { const s = document.createElement('span'); s.textContent = p.dataset.year || ''; mk.appendChild(s); this.markers.push(s); });

    this.setHeight();
  }
  setHeight() { this.section.style.height = (this.n * this.panelVh) + 'vh'; }
  update() {
    const rect = this.section.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) return;
    const scrollable = this.section.offsetHeight - vh;
    const p = clamp((-rect.top) / scrollable);
    const W = window.innerWidth;
    const pos = p * (this.n - 1);
    if (this.track) this.track.style.transform = `translate3d(${(-pos * W).toFixed(1)}px,0,0)`;

    for (let i = 0; i < this.n; i++) {
      const d = pos - i;
      const ad = Math.abs(d);
      if (this.imgs[i]) this.imgs[i].style.transform = `translate3d(${(d * 52).toFixed(1)}px,0,0) scale(1.12)`;
      if (this.ghosts[i]) this.ghosts[i].style.transform = `translate(-50%,-58%) translateX(${(-d * 34).toFixed(1)}px)`;
      if (this.captions[i]) {
        const o = clamp(1 - ad * 1.5);
        this.captions[i].style.opacity = o.toFixed(3);
        this.captions[i].style.transform = `translateY(${(ad * 46).toFixed(1)}px)`;
        if (o > 0.55 && this.splits[i]) this.splits[i].classList.add('is-in');
      }
    }
    if (this.bar) this.bar.style.transform = `scaleX(${p.toFixed(3)})`;
    const active = Math.round(pos);
    if (active !== this.active) {
      this.active = active;
      this.markers.forEach((m, i) => m.classList.toggle('is-on', i === active));
    }
  }
}

/* ============================================================
   13c. COACHING — floating vertical scroll (objects through space)
   Coaches drift up through the frame, each centred for a moment then
   floating away. Portrait, typography and a ghost numeral each move on
   their own plane; the backdrop drifts very slowly behind them.
   ============================================================ */
function hexA(hex, a) {
  hex = String(hex).trim().replace('#', '');
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  const n = parseInt(hex, 16) || 0;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

class CoachScenes {
  constructor(section) {
    this.section = section;
    this.stage = section.querySelector('[data-coach-stage]');
    this.bg = section.querySelector('[data-coach-bg]');
    this.glow = section.querySelector('[data-coach-glow]');
    this.coaches = [...section.querySelectorAll('.float')];
    this.portraits = this.coaches.map((c) => c.querySelector('[data-coach-portrait]'));
    this.frames = this.coaches.map((c) => c.querySelector('[data-coach-frame]'));
    this.types = this.coaches.map((c) => c.querySelector('[data-coach-type]'));
    this.ghosts = this.coaches.map((c) => c.querySelector('[data-coach-ghost]'));
    this.accents = this.coaches.map((c) => (c.style.getPropertyValue('--accent') || '#fdd630').trim());
    this.idxEl = section.querySelector('[data-coach-idx]');
    this.totEl = section.querySelector('[data-coach-tot]');
    this.barEl = section.querySelector('[data-coach-bar]');
    this.n = this.coaches.length;
    this.vh = parseFloat(section.dataset.coachVh) || 118;
    this.active = -1;
    this.pointer = { x: 0, y: 0, cx: 0, cy: 0 };
    if (this.totEl) this.totEl.textContent = String(this.n).padStart(2, '0');
    this.setHeight();

    if (!IS_TOUCH && !RM) {
      this.stage.addEventListener('pointermove', (e) => {
        const r = this.stage.getBoundingClientRect();
        this.pointer.x = (e.clientX - r.left) / r.width - 0.5;
        this.pointer.y = (e.clientY - r.top) / r.height - 0.5;
      }, { passive: true });
      this.stage.addEventListener('pointerleave', () => { this.pointer.x = 0; this.pointer.y = 0; });
    }
  }

  setHeight() { this.section.style.height = RM ? '' : (this.n * this.vh) + 'vh'; }

  update() {
    const rect = this.section.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < -10 || rect.top > vh + 10) return;
    const n = this.n;

    if (RM) {
      this.coaches.forEach((c, i) => { c.style.opacity = i === 0 ? '1' : '0'; c.style.visibility = i === 0 ? 'visible' : 'hidden'; });
      return;
    }

    const scrollable = this.section.offsetHeight - vh;
    const p = clamp((-rect.top) / scrollable);
    // gentler vertical drift over a wider, more overlapping window → soft, weightless float
    const travel = vh * 0.82;
    const W = 1.62 / n;
    let best = 0, bestD = 1e9;

    for (let i = 0; i < n; i++) {
      const center = (i + 0.5) / n;
      const lt = (p - (center - W / 2)) / W;
      const c = this.coaches[i];
      if (lt <= -0.2 || lt >= 1.2) { c.style.opacity = '0'; c.style.visibility = 'hidden'; continue; }
      c.style.visibility = 'visible';
      const clt = clamp(lt);
      const cd = Math.abs(0.5 - clt);
      const fade = clamp(Math.min(clt, 1 - clt) / 0.28);
      c.style.opacity = fade.toFixed(3);
      c.style.zIndex = String(10 + Math.round((1 - cd) * 10));

      // portrait — the hero plane: full travel, barely-there scale breathing
      const port = this.portraits[i];
      if (port) {
        const py = (0.5 - clt) * travel;
        const s = 0.95 + Math.sin(clt * Math.PI) * 0.05;
        port.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      }
      // typography — near plane, drifts slowest so it lingers, calm to read
      const type = this.types[i];
      if (type) {
        const ty = (0.5 - clt) * travel * 0.4;
        type.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        type.style.opacity = clamp(Math.min(clt, 1 - clt) / 0.34).toFixed(3);
      }
      // ghost numeral — deep plane, drifts fastest for parallax depth, very faint
      const gh = this.ghosts[i];
      if (gh) {
        const gy = (0.5 - clt) * travel * 1.5;
        gh.style.transform = `translate(-50%, -50%) translate3d(0, ${gy.toFixed(1)}px, 0)`;
        gh.style.opacity = (fade * 0.5).toFixed(3);
      }
      if (cd < bestD) { bestD = cd; best = i; }
    }

    // very slow background drift + centred coach's accent glow
    if (this.bg) this.bg.style.transform = `translate3d(0, ${(-p * vh * 0.06).toFixed(1)}px, 0)`;
    if (this.barEl) this.barEl.style.transform = `scaleX(${p.toFixed(4)})`;
    if (best !== this.active) {
      this.active = best;
      if (this.idxEl) this.idxEl.textContent = String(best + 1).padStart(2, '0');
      if (this.glow) this.glow.style.background = `radial-gradient(46% 46% at 50% 46%, ${hexA(this.accents[best], 0.18)}, transparent 70%)`;
    }
  }

  drift() {
    if (RM || IS_TOUCH || this.active < 0) return;
    const rect = this.section.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    this.pointer.cx = lerp(this.pointer.cx, this.pointer.x, 0.06);
    this.pointer.cy = lerp(this.pointer.cy, this.pointer.y, 0.06);
    const f = this.frames[this.active];
    if (f) f.style.transform = `translate3d(${(-this.pointer.cx * 22).toFixed(1)}px, ${(-this.pointer.cy * 16).toFixed(1)}px, 0)`;
  }
}

/* ============================================================
   13d. SHOP — The Floor Collection: a scroll-driven print gallery.
   One object at a time: the current piece exits upward as the next
   rises from below, rotating slightly with a sweeping light.
   ============================================================ */
class Gallery {
  constructor(section) {
    this.section = section;
    this.stage = section.querySelector('.gallery__stage');
    this.items = [...section.querySelectorAll('[data-item]')];
    this.objects = this.items.map((it) => it.querySelector('[data-object]'));
    this.metas = this.items.map((it) => it.querySelector('[data-meta]'));
    this.sheens = this.items.map((it) => it.querySelector('[data-sheen]'));
    this.idxEl = section.querySelector('[data-gallery-idx]');
    this.totEl = section.querySelector('[data-gallery-tot]');
    this.barEl = section.querySelector('[data-gallery-bar]');
    this.ghostEl = section.querySelector('[data-gallery-ghost]');
    this.n = this.items.length;
    this.vh = parseFloat(section.dataset.galleryVh) || 112;
    this.active = -1;
    if (this.totEl) this.totEl.textContent = String(this.n).padStart(2, '0');
    this.setHeight();
  }

  setHeight() { this.section.style.height = RM ? '' : (this.n * this.vh) + 'vh'; }

  update() {
    const rect = this.section.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < -10 || rect.top > vh + 10) return;
    const n = this.n;

    if (RM) {
      this.items.forEach((it, i) => { it.style.opacity = i === 0 ? '1' : '0'; it.style.visibility = i === 0 ? 'visible' : 'hidden'; });
      return;
    }

    const scrollable = this.section.offsetHeight - vh;
    const p = clamp((-rect.top) / scrollable);
    // slow, suspended drift; wide overlap so one hero dissolves softly into the next
    const travel = vh * 0.82;
    const W = 1.55 / n;
    let best = 0, bestD = 1e9;

    for (let i = 0; i < n; i++) {
      const center = (i + 0.5) / n;
      const lt = (p - (center - W / 2)) / W;
      const it = this.items[i];
      if (lt <= -0.22 || lt >= 1.22) { it.style.opacity = '0'; it.style.visibility = 'hidden'; continue; }
      it.style.visibility = 'visible';
      const clt = clamp(lt);
      const cd = Math.abs(0.5 - clt);
      it.style.opacity = clamp(Math.min(clt, 1 - clt) / 0.26).toFixed(3);
      it.style.zIndex = String(10 + Math.round((1 - cd) * 10));

      // the print — suspended in space: full travel, subtle scale + a hint of rotation
      const ob = this.objects[i];
      if (ob) {
        const oy = (0.5 - clt) * travel;
        const s = 0.9 + Math.sin(clt * Math.PI) * 0.12;
        const rotY = (clt - 0.5) * 9;
        const rotX = (0.5 - Math.sin(clt * Math.PI)) * 3.5;
        ob.style.transform = `translate3d(0, ${oy.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      }
      // a slow sweep of cinematic light across the surface
      const sh = this.sheens[i];
      if (sh) sh.style.transform = `translateX(${((clt - 0.5) * 220).toFixed(1)}%)`;

      // typography — near plane, drifts slowest so it settles beside the object
      const mt = this.metas[i];
      if (mt) {
        const my = (0.5 - clt) * travel * 0.4;
        mt.style.transform = `translate3d(0, ${my.toFixed(1)}px, 0)`;
        mt.style.opacity = clamp(Math.min(clt, 1 - clt) / 0.34).toFixed(3);
      }
      if (cd < bestD) { bestD = cd; best = i; }
    }

    if (this.barEl) this.barEl.style.transform = `scaleX(${p.toFixed(4)})`;
    if (best !== this.active) {
      this.active = best;
      const label = String(best + 1).padStart(2, '0');
      if (this.idxEl) this.idxEl.textContent = label;
      if (this.ghostEl) this.ghostEl.textContent = label;
    }
  }
}

let storyReels = [];
let coachScenes = [];
let galleries = [];
function initStory() { storyReels = [...document.querySelectorAll('[data-reel]')].map((s) => new StoryReel(s)); }
function initCoaches() { coachScenes = [...document.querySelectorAll('[data-coaches]')].map((s) => new CoachScenes(s)); }
function initGallery() { galleries = [...document.querySelectorAll('[data-gallery]')].map((s) => new Gallery(s)); }
function updateStoryCoaches() { for (const s of storyReels) s.update(); for (const c of coachScenes) c.update(); for (const g of galleries) g.update(); }
function updateCoachDrift() { for (const c of coachScenes) c.drift(); }
function resizeStoryCoaches() { for (const s of storyReels) s.setHeight(); for (const c of coachScenes) c.setHeight(); for (const g of galleries) g.setHeight(); }

/* ============================================================
   13d. GIFT VOUCHER — 3D tilt card + denomination selector
   ============================================================ */
function initVoucher() {
  const stage = document.querySelector('[data-voucher-stage]');
  const card = document.querySelector('[data-voucher-card]');
  const amtEl = document.querySelector('[data-voucher-amt]');
  const amounts = document.querySelector('[data-voucher-amounts]');
  if (!card) return;

  if (stage && !IS_TOUCH && !RM) {
    let raf = false;
    const state = { rx: 0, ry: 0, trx: 0, try_: 0 };
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      state.trx = ((e.clientY - r.top) / r.height - 0.5) * -14;
      state.try_ = ((e.clientX - r.left) / r.width - 0.5) * 18;
      if (!raf) { raf = true; requestAnimationFrame(tick); }
    });
    stage.addEventListener('pointerleave', () => { state.trx = 0; state.try_ = 0; if (!raf) { raf = true; requestAnimationFrame(tick); } });
    const tick = () => {
      state.rx += (state.trx - state.rx) * 0.12;
      state.ry += (state.try_ - state.ry) * 0.12;
      card.style.transform = `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg)`;
      if (Math.abs(state.trx - state.rx) > 0.05 || Math.abs(state.try_ - state.ry) > 0.05) requestAnimationFrame(tick);
      else raf = false;
    };
  }

  if (amounts && amtEl) {
    amounts.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-amt]');
      if (!btn) return;
      amounts.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b === btn));
      amtEl.textContent = btn.dataset.amt;
      amtEl.classList.remove('flip'); void amtEl.offsetWidth; amtEl.classList.add('flip');
    });
  }
}

/* ============================================================
   14. BOOT
   ============================================================ */
const preloader = document.getElementById('preloader');
const fillEl = document.getElementById('preloadFill');
const countEl = document.getElementById('preloadCount');

let lenis = null;
let scrollY = 0;
let scrollVel = 0;
let onScrollHeader = null;
let lastT = performance.now();

function startExperience() {
  document.getElementById('year').textContent = new Date().getFullYear();

  initLazyImages();
  initParallax();
  initCine();
  initStory();
  initCoaches();
  initGallery();
  initVoucher();
  initLocations();
  initMagnetic();
  onScrollHeader = initHeader();

  // split text + reveals depend on final font metrics — wait for fonts so
  // measured line-breaks and word widths are correct (no clipping on font swap)
  const initTypography = () => {
    initSplits();
    initReveals();
    initMarquee();
    const firstSplit = document.querySelector('.beat[data-beat="0"] .split');
    if (firstSplit) requestAnimationFrame(() => firstSplit.classList.add('is-in'));
    updateBeats();
    updateCine();
    updateStoryCoaches();
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initTypography);
    setTimeout(initTypography, 1500); // safety net if fonts hang
  } else {
    initTypography();
  }

  // Smooth scroll
  if (!RM) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenis.on('scroll', (e) => {
      scrollY = e.scroll;
      scrollVel = e.velocity || 0;
      computeHeroProgress();
      updateBeats();
      updateCine();
      updateStoryCoaches();
      if (onScrollHeader) onScrollHeader(scrollY);
    });
  } else {
    // reduced motion: static hero on first frame
    computeHeroProgress();
    updateBeats();
    updateCine();
    updateStoryCoaches();
    const b0 = document.querySelector('.beat[data-beat="0"] .split');
    if (b0) b0.classList.add('is-in');
    window.addEventListener('scroll', () => { scrollY = window.scrollY; updateCine(); updateStoryCoaches(); if (onScrollHeader) onScrollHeader(scrollY); }, { passive: true });
  }
  initMenu(lenis);

  // reveal beat 0 immediately
  const firstSplit = document.querySelector('.beat[data-beat="0"] .split');
  if (firstSplit) requestAnimationFrame(() => firstSplit.classList.add('is-in'));

  // first paint of the sequence
  computeHeroProgress();
  drawFrame(0);
  updateBeats();
  updateCine();
  updateStoryCoaches();

  let resizeT;
  window.addEventListener('resize', () => {
    sizeCanvas();
    resizeCine();
    resizeStoryCoaches();
    computeHeroProgress();
    drawFrame(Math.round(idxCurrent));
    updateCine();
    updateStoryCoaches();
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      initSplits();          // re-measure line breaks / word widths for new width
      markVisibleSplits();   // keep on-screen text revealed
      updateBeats();
      updateCine();
      updateStoryCoaches();
      initMarquee();
    }, 260);
  });

  requestAnimationFrame(raf);
}

function raf(now) {
  const dt = Math.min(now - lastT, 50);
  lastT = now;
  if (lenis) lenis.raf(now);
  updateSequence();
  updateParallax();
  updateMarquee(dt, scrollVel);
  updateCineTilt();
  updateCoachDrift();
  requestAnimationFrame(raf);
}

/* ---- kick off ---- */
sizeCanvas();

if (RM) {
  // don't block on the whole sequence for reduced-motion users
  preloadSequence(() => {}, () => {});
  const img = new Image();
  img.onload = () => { SEQ.images[0] = img; SEQ.loaded[0] = true; drawFrame(0); };
  img.src = SEQ.path(1);
  preloader.classList.add('is-done');
  setTimeout(() => preloader.remove(), 400);
  startExperience();
} else {
  const startedAt = performance.now();
  preloadSequence(
    (p) => {
      const pct = Math.round(p * 100);
      if (fillEl) fillEl.style.width = pct + '%';
      if (countEl) countEl.textContent = pct;
      // draw the very first frame as soon as it's available for an instant backdrop
      if (SEQ.loaded[0] && drawnIndex === -1) drawFrame(0);
    },
    () => {
      const elapsed = performance.now() - startedAt;
      const wait = Math.max(0, 900 - elapsed); // let the preloader breathe
      setTimeout(() => {
        preloader.classList.add('is-done');
        setTimeout(() => preloader.remove(), 1200);
        startExperience();
      }, wait);
    }
  );
}
