# Swarm®

Next.js (App Router), exported as static files for Vercel. Plain CSS, no UI or
animation libraries. The 3D globe is `three` / `@react-three/fiber`.

## Run it

```
npm install
npm run dev
```

`npm run build` writes the finished site to `out/`. `npm run lint` checks the code.

## Changing the words and pictures

| To change…                              | Edit this file        |
| --------------------------------------- | --------------------- |
| Anything written on the home page, including the "See Why +" popup | `src/content/home.js` |
| Menu links, footer columns, "Site by"   | `src/content/site.js` |

**Pictures:** put the file in `public/` (say `public/home/hero.jpg`) and set the
matching `image: ''` in `src/content/home.js` to `'/home/hero.jpg'`. Until then
an outlined placeholder holds its place. Export pictures at about twice the size
they're shown, as `.webp` or `.jpg`: nothing resizes them for you.

A footer link with an empty `href` shows as plain text until you give it one.

**"Coming soon":** Shop (in the menu), "See the Research" and "Read More" have no
page yet, so they show a tooltip and go nowhere. Footer links without an
address get the "not allowed" cursor too. To make Shop real, replace
`soon: true` with `path: '/shop'` in `src/content/site.js` and add
`src/app/shop/page.jsx`. For the others, swap `<ComingSoon>` for a link in
`src/app/page.jsx` (and in `StatPopup.jsx` for the one in the popup).

## Changing the look (no JavaScript needed)

Most pieces keep their look in their own `.css` file, starting with a
**"DESIGN KNOBS"** block: plain-English variables for position, size, colors and
timing. Change a value, save, and the site updates.

| To change…                                        | Edit this file                          |
| ------------------------------------------------- | --------------------------------------- |
| Site-wide colors, the YELLOW, the button colors (rest and hover), side margins, content width, and the ONE LOOK every box shares (menu, email box, popup, Data panel: white, outline, blur, corners, the hover square on buttons) | `:root` in `src/app/globals.css` |
| Home page: space between sections, the sticky list's width / position / grey | `.home` knobs in `src/app/home.css` |
| The menu at the top (size, speed, how white it is open, the wash and blur behind it, the grey of "Shop") | `src/components/layout/SiteNav.css` |
| The "See Why +" popup (width, colors, how blurry the page gets behind it, how fast it opens and closes) | `src/components/home/StatPopup.css` |
| The "coming soon" tooltip: its look; how far it sits from the mouse and how long a tap shows it | `src/components/ui/ComingSoon.css`; top of `ComingSoon.jsx` |
| The email box (width, where it sits)              | `src/components/layout/SignupBox.css` |
| The footer (height, wordmark size, line color, the sky before the scene loads) | `src/components/footer/Footer.css` |
| Whether the footer sky follows the real time of day, when its text flips dark / light, and how early the scene starts loading | top of `src/components/footer/Footer.jsx` (`FOLLOW_CLOCK`, `DESIGN_HOUR`, `DAY_STARTS`, `NIGHT_STARTS`, `LOAD_AHEAD`) |
| The sky's daytime colors, and where they sit      | `DAY_SKY`, `SKY_STOPS` in `src/hooks/useTimeOfDay.js` |
| The footer reveal (the page slides up off the footer): the page's rounded bottom edge and shadow; the footer's height | `body > main` in `src/app/globals.css`; `--footer-height` at the top of `src/components/footer/Footer.css` |
| Load-in for text, pictures, frames and the menu/email boxes (rises, fades and un-blurs as it comes into view): distance, blur, duration; the gap between pieces | top of `src/components/layout/TextReveal.css`; `STAGGER_MS` in `TextReveal.jsx` |
| Smooth scrolling (Lenis, set up as on atmos.earth): how fast the page catches up | `LERP` at the top of `src/components/layout/SmoothScroll.jsx` |
| The push-around lotion in the Moisturizing Lotion frame (ported from experiments/goo): colours, finger size, runniness, settle time, grid detail | top of `src/components/home/goo.js` |
| The soft moving noise in the footer sky: on/off, strength, patch size, drift speed, how much the pointer stirs it | top of `src/components/scene/SkyNoise.jsx` |
| The grass (height of each layer, how much the tiles overlap) | top of `src/components/scene/GrassLayers.jsx` |
| The Data panel (slide-in from the left, globe)    | `src/components/info/InfoPanel.css`     |
| The disease tooltip beside the swarm circle       | `src/components/scene/BugTooltip.css`   |
| The Data panel's "Location" section — its look (type, bars, spacing) | `src/components/info/LocationFacts.css` |
| …what it says: how temperature shifts with the year (warming path), the words for "Low / High…" populations, how regions are named | top of `src/data/locationFacts.js` |
| …each city's region and normal climate (average, summer/winter swing, day/night swing) | `src/data/cities.js` |
| The swarm circle (color, size) and the yellow highlight on diseased bugs — its yellow on a dark sky vs a pale sky, the glow, the thin outline, and how bright the sky must be before the pale look takes over | top of `src/components/scene/SwarmCanvas.jsx` (`RING_*`, `HIGHLIGHT_*`, `PALE_SKY_*`) |
| The mosquitoes' color (`'auto'` = white in the dark, dark in the light, with the grey chosen from the sky at dawn/dusk — or a fixed color), how solid each kind is, how fast the shade eases, and how many bugs a moving mouse can spawn per frame | `BUG_COLOR`, `BUG_ALPHA`, `BUG_SHADE_EASE_MS`, `MAX_SPAWNS_PER_FRAME` at the top of `src/components/scene/SwarmCanvas.jsx` (the "pick the grey" maths: `bugContrast.js`) |
| The click ("bug spray") ripple — it displaces the sky's noise. `RIPPLE_STYLE`: `'sky'` (default), `'soft'` (the earlier blurred ring, also used if the sky can't draw) or `'line'`; add `?ripple=soft` to the page address to compare | `SPRAY_MS`, `SPRAY_SIZE`, `SPRAY_DEPTH`, `SPRAY_WIDTH`, `SPRAY_RAGGED` at the top of `src/components/scene/SkyNoise.jsx`; `RIPPLE_STYLE` in `softRipple.js` |
| The grass wake (**currently switched off** — set `GRASS_WAKE` to `true` to bring it back) — the grass swaying and settling behind the pointer as you move through it (a patch of simulated water that travels with the pointer; no circles). Chrome/Edge bend the blades; Safari and Firefox get a stronger light/shade version of the same wake instead, since they can't bend what's behind an element | `GRASS_WAKE` (on/off — it's off right now), how it's stirred (`WAKE_WIDTH`, `WAKE_DEPTH`) and how smooth that is (`POINTER_SMOOTHING_MS` — more = silkier, but the wake trails the pointer a little), the water (`WATER_SPEED`, `WATER_DAMPING` — lower = the grass settles faster), its look (`WATER_BEND`, `SWAY` — lower = more side-to-side, `WATER_SHINE`, `LIGHT_ANGLE`) and how hard it works (`WAKE_AREA`, `WATER_FPS` — 60 by default, drop to 30 to go lighter; it also backs off by itself if the browser struggles — and `WATER_CELL`) at the top of `src/components/scene/grassWake.js`; **how tall the strip of grass that reacts is** (`--wake-zone-height`, the sky above it is never touched) and how far down it the light/shade fades in (`--wake-shine-full-at`) in `src/components/scene/SwarmCanvas.css` |
| Which diseases exist + how contagious each is     | `src/data/diseaseData.js` (`DISEASES`)  |
| Where the disease cloud sits, and when (by year)  | `src/data/diseaseHotspots.js`           |
| The year slider's range (1900–2100) and "today"   | `TIMELINE` in `src/data/diseaseHotspots.js` |
| The cloud's COLOR + strength                      | top of `src/components/globe/diseaseCloud.js` (`CLOUD_COLOR`) |
| The Year + Time of day sliders' look (line, handle, type, the painted day) | `src/components/info/RangeSlider.css` |
| How many mosquitoes / ticks there are (by place, year, hour) | `src/data/bugActivity.js` (the knobs at the top; the dawn/dusk curves are `mosquitoActivity` / `tickActivity`) |
| The cities in the Data panel (names, places, bug pressure) | `src/data/cities.js`           |
| How far the globe tips up/down to center a city (1 = dead center, 0 = turns left/right only) | `FOCUS_TILT` in `src/components/globe/Globe3D.jsx` |
| The Data panel globe's motion: auto-spin speed, how long a flick coasts, the drag-vs-click threshold (it spins by default, stops when a city is picked, starts again on any drag) | `SPIN_SPEED`, `COAST_DECAY`, `MAX_COAST`, `DRAG_THRESHOLD_PX` in `src/components/globe/Globe3D.jsx` |
| The location pill + its arrows (colors, size)     | `--info-tag-*` / `--info-arrow-*` knobs in `src/components/info/InfoPanel.css` |
| The other pages: title size, content width, the sign-off line | `src/components/page/Page.css` |

Text on the other pages lives in their `page.jsx`.

**The small mono labels** are Suisse Int'l Mono. It's a commercial font and this
repository is public, so the file isn't in it: the site uses a copy installed on
the viewer's computer, and otherwise the system's mono. To ship it, add your
licensed web font to `public/fonts/` and point `@font-face 'Swarm Mono'` in
`src/app/globals.css` at it.

## Structure

```
src/
  app/                      one folder per address; layout.jsx adds the menu,
                            email box and footer to every page
  content/                  the words and links
  components/
    layout/                 SiteNav (menu), SignupBox (email)
    home/                   FeatureNav (the sticky list), Media (picture box),
                            StatPopup ("See Why +")
    ui/                     ComingSoon (the tooltip)
    footer/                 Footer (text, links, "i"), FooterScene (what moves)
    scene/                  sky, grass, grain, the swarm canvas, ripples
    info/                   the Data panel
    globe/                  the 3D globe (load it from lazyGlobe.js)
    page/                   the frame shared by the pages other than Home
  data/                     cities, bug + disease numbers (placeholders)
  hooks/                    time of day, swarm settings
```

## Keeping it fast

- **Nothing moves until you can see it.** The footer scene loads once the page
  has finished and the browser is idle, so it's ready when you scroll to it, and
  stands completely still while off screen. Keep new animation behind the same
  `active` flag.
- **The grass** is `src/assets/grass.svg`. Keep filters and blurs out of that
  file (they're very slow to draw). The two soft layers are pre-blurred pictures:
  after changing the artwork, run `node scripts/soft-grass.mjs`.
- **Heavy things wait to be asked for.** The Data panel and three.js download
  when you press "i". Import the globe from
  `src/components/globe/lazyGlobe.js`, never straight from `Globe3D.jsx`.
- **The home page's words are plain HTML.** Keep `'use client'` to the pieces
  that react to the visitor.
- **Blur is costly.** Each frosted box re-blurs what's behind it as it moves, so
  add them sparingly and keep them small.
- Add `?perf` to the address for a live frame meter.

## What's placeholder or not connected yet

- **The email box saves nothing.** It says thanks and stops there; it needs a
  mailing service (`src/components/layout/SignupBox.jsx`).
- Pictures, the "xyz" copy and the footnotes for ¹ and * on the home page.
- Social, contact and credit links.
- Bug and disease data, and the guesses made for "Your location" (region,
  climate, bug pressure). The location itself is used in the page only: never
  sent anywhere, never saved.

## Deploying

**GitHub Pages (live):** every push to `main` runs `.github/workflows/deploy.yml`,
which builds the site for https://generaliststudio.github.io/swarm-site/. Pages
serves from a sub-folder, so point to files in `public/` with `asset()` from
`src/content/asset.js`.

**Vercel:** import the GitHub repository and pick the branch; it detects Next.js
with no further settings. Addresses ending in `.vercel.app` are hidden from
search engines on purpose (`vercel.json`).
