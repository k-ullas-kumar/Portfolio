# Ullas Kumar — Portfolio

Vite + GSAP + Lenis + a WebGL red-smoke shader. No framework.

## Run it

```bash
npm install
npm run dev        # opens http://localhost:5173
npm run build      # production build in /dist (deploy anywhere: Netlify, Vercel, GitHub Pages)
```

Add `?skip` to the URL (`localhost:5173/?skip`) to jump past the intro while you work.

## Edit your content

Everything you need to change is in **`src/config.js`**: role, tagline, email, social links,
projects, about text, stats, services. Anything marked `PLACEHOLDER` is sample content.

Project images: put files in `public/img/work/` and set `img: 'work/yourfile.webp'`.

## The experience

1. **Intro** (`src/intro.js`) — red ball falls → exclamation mark → leans left, ULLAS pops up →
   leans right, KUMAR pops up → mark flies off, letters spin into PORTFOLIO → red flash.
2. **Hero** (`src/hero.js`) — ONE continuous scroll animation, made from your two AI video clips:
   top-down view → camera descends → you stand → walk → sit on the chair → your name rises behind you.
   The ring, red slab, smoke and name all move on the same scroll timeline.
3. **Hover** — move the cursor ONTO him: a circle follows the cursor and turns him into the red/black "warrior".
4. **Sections** (`src/sections.js`) — horizontal Work scroll, About, Services marquee, Contact.
5. **Smoke** (`src/smoke.js`) — live red smoke that reacts to the mouse and bursts on hover.

## How the hero animation is built

`public/seq/` holds 197 frames cut from your two clips:

- `p_###.webp` — you, background removed (transparent)
- `b_###.jpg` — the studio backdrop with you removed, shown dimmed inside the red ring
- `meta.json` — frame count / sizes

Scroll position → frame number. To use different clips, send them to Claude and the sequence is rebuilt.
Scroll length is `end: '+=260%'` in `src/hero.js` — lower it for a shorter hero, raise it for a slower one.

## Notes

- The source clips are 720 x 720, so the frames are upscaled to 960 px. That is sharp on laptop screens but
  cannot add real detail for true 4K displays. Re-generate the clips at 1080p for a sharper result.
- A real warrior artwork for the hover would need its own video clip; until then the built-in recolour is used.
