# Warehouse Gym — Cinematic Scroll Experience

A high-end, scroll-driven cinematic web experience for Warehouse Gym (Dubai · Abu Dhabi),
built on **Next.js (App Router) + TypeScript**. The entire site behaves like one continuous
camera movement — a 480-frame image sequence is scrubbed by scroll, then flows seamlessly
into layered, parallax storytelling sections and a scroll-driven Three.js interlude.

## Run it

```bash
npm install
npm run dev      # development  → http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

Deploys to **Vercel with zero configuration** — it's a standard Next.js app.

## Architecture

```
app/
  layout.tsx        Root layout — SEO metadata, next/font (Montserrat), globals.css
  page.tsx          Composes every section
  globals.css       Design system + all section styling
components/
  Preloader, Hud, Menu, Footer, BackToTop
  CinematicEngine   'use client' — boots the engine via dynamic import (client-only)
  sections/         Hero · Story · Coaches · Classes · Forge · Locations · Shop · Voucher · Join
lib/engine/
  experience.ts     The scroll-linked experience engine (Lenis, hero sequence, sections…)
  forge.ts          The Three.js "forge" interlude (three.js is dynamically imported)
public/
  frame/            480-frame cinematic sequence  (frame (1..480).webp)
  images/  videos/  logo/
```

**Sections are presentational** server components that render the markup; the vanilla engine
in `lib/engine` attaches to it after mount by DOM id/class/`data-*` hooks — exactly as the
original build did, so all animation, scroll and the frame-sequence hero are preserved 1:1.

### Optimised, code-split loading
- `CinematicEngine` **dynamically imports** the engine inside a client effect, so it (and the
  heavy **three.js** chunk) stay out of the initial/server bundle and load only in the browser
  after the DOM is mounted. Initial First-Load JS stays small (~108 kB); three.js arrives in a
  separate lazy chunk when the forge nears the viewport.
- `next/font/google` loads Montserrat (self-hosted, no render-blocking `<link>`), exposed as the
  `--font-mont` CSS variable consumed by `--ff`.
- `next/image` optimises the editorial shop photo. The frame sequence (drawn to `<canvas>`) and
  CSS `background-image` scenery cannot use `next/image`; those local assets are served from
  `/public` as-is.

### The hero sequence
- A `<canvas>` is pinned for ~5.6 screens of scroll. Scroll progress maps directly to a frame
  index, so **every one of the 480 frames is used** — no decimation, no skipping.
- Frames are **preloaded intelligently** (ordered, concurrency-limited, `img.decode()`) behind a
  branded loader with real progress; a nearest-loaded fallback keeps the canvas never-blank.
- Overlay "beats" cross-fade and drift with the camera as the frames advance.

### Every section, its own visual language
- **Story** — a horizontal documentary timeline (foreground/midground/background parallax).
- **Coaching** — letterboxed full-screen portrait scenes with film-cut wipe transitions.
- **Classes** — four worlds revealed one at a time; Cardio uses an on-screen-only motion video.
- **Forge** — a scroll-driven Three.js kettlebell: rotation, orbiting light, evolving shadow,
  reflections building on a glossy floor, with large typography orbiting the object.
- **Locations** — a cinematic atlas: full-bleed imagery, colossal ghost typography, a living
  constellation navigator with layered parallax and premium switching.
- **Shop** — an editorial magazine spread. **Gift Vouchers** — a luxury 3D-tilt gift card.

### The HUD, and everything else
- A floating, glass, adaptive HUD with a morphing chapter indicator and a fullscreen menu.
- Split-text reveals gated on `document.fonts.ready`; `IntersectionObserver` reveals; parallax
  and magnetic buttons in a single rAF loop; interactive locations.
- Fully responsive and respects **`prefers-reduced-motion`** (static hero + first scenes).

## Brand
Black `#000` · Gold `#FDD630` · Montserrat · sharp-cornered buttons — per `public/Branding.txt`.
Content is drawn from `public/content.txt` and `public/about-wh-gym.txt`.
