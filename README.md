# Warehouse Gym — Cinematic Scroll Experience

A high-end, scroll-driven cinematic web experience for Warehouse Gym (Dubai · Abu Dhabi).
The entire site behaves like one continuous camera movement — a 480-frame image sequence
is scrubbed by scroll, then flows seamlessly into layered, parallax storytelling sections.

## Run it

It must be served over HTTP (ES modules + the frame sequence won't load from `file://`).

```bash
npm start          # → http://localhost:4173
# or choose a port:
node serve.mjs 8080
```

`serve.mjs` is a tiny zero-dependency static server (with video range-request support and
long-cache headers for the frame sequence).

## How it works

| Piece | File |
|------|------|
| Markup / sections | `index.html` |
| Design system + all section styling | `assets/css/style.css` |
| Experience engine | `assets/js/app.js` |
| Smooth scroll + micro-motion libs (self-contained UMD) | `assets/vendor/lenis.min.js`, `assets/vendor/motion.js` |
| 480-frame cinematic sequence | `public/frame/frame (1..480).webp` |

### The hero sequence
- A `<canvas>` is pinned for ~5.6 screens of scroll. Scroll progress maps directly to a
  frame index, so **every one of the 480 frames is used** — no decimation, no skipping.
- All frames are **preloaded intelligently** (ordered, concurrency-limited, `img.decode()`)
  behind a branded loader that reports real progress. A nearest-loaded fallback guarantees
  the canvas is never blank while scrubbing.
- The index is lightly smoothed on top of Lenis' smoothed scroll for a buttery scrub.
- Overlay "beats" (headlines) cross-fade and drift with the camera as the frames advance.

Scroll **down** advances the cinematic (frame 1 → 480); scroll **up** reverses it. To invert
that mapping, change one line in `updateSequence()` (`heroProgress` → `1 - heroProgress`).

### Every section, its own visual language (no reused templates)
- **Story** (`StoryReel`, `.reel`) — a **horizontal documentary timeline**: vertical scroll
  drives a sideways camera pan through chapters with foreground/midground/background parallax
  (subtitle → ghost numeral → image), a timeline rail with year markers, film-subtitle captions.
- **Coaching** (`CoachScenes`, `.coaches`) — **letterboxed full-screen portrait scenes** with
  **film-cut wipe** transitions, a unique lighting mood/accent per coach, camera-drift + a
  hover focus-zoom, a side index rail and cinematic bars. No cards, no grid.
- **Classes** (`CineSection`, `.cine`) — four worlds revealed one at a time; Cardio uses a
  **motion video** background that plays only while on screen. *(Unchanged / approved.)*
- **Shop** (`.mag`) — an **editorial magazine spread**: masthead metadata, an N°01 index,
  a hero object, a drop-cap column and an overlapping display headline.
- **Gift Vouchers** (`initVoucher`, `.voucher`) — a **luxury gift-card product experience**:
  a 3D-tilt card with a gold shine sweep, a live denomination selector and emotional copy.

The pinned film engine (`CineSection`) now powers Classes only; Story and Coaching each have
their own dedicated controller so no two sections share layout logic.

### The HUD (header)
Not a navbar — a floating, glass, adaptive interface: a logo pill, a **chapter indicator**
that morphs as you move through the film (`00 Prologue → 01 The Story → …`), and a menu
trigger that opens a fullscreen interactive layer. It lifts away on scroll-down, returns on
scroll-up, and frosts into glass once you leave the hero.

### Everything else
- **Refined hero** — the image sequence with minimal, film-like title overlays (small,
  elegant, lots of negative space) that drift with the camera.
- **Split-text reveals** (chars / words / measured lines) gated on `document.fonts.ready` so
  line-breaks are measured against the final Montserrat metrics, and re-split on resize.
- **Reveals / counters** via `IntersectionObserver`; **parallax** and **magnetic** buttons
  run in a single rAF loop. Uses the clean default system cursor.
- **Interactive locations**: hovering a branch morphs the background and expands its details.
- Fully **responsive** (fullscreen mobile menu) and respects **`prefers-reduced-motion`**
  (static hero + static first scene of each section, no smooth-scroll).

## Brand
Black `#000` · Gold `#FDD630` · Montserrat · sharp-cornered buttons — per `public/Branding.txt`.
Content is drawn from `public/content.txt` and `public/about-wh-gym.txt`.
