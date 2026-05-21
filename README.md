# The Leaf — Cafe & Brew (Marketing Website)

Single-page marketing site for **The Leaf** (Bhopal, Arera Colony): cinematic hero, full menu presentation, gallery, reviews, contact actions, and polished day/night theming. Built for production hosting (static build).

Use this document to **scope deliverables** and **estimate value** when selling or handing off to the cafe owner.

---

## Executive summary

| Area | What the owner gets |
|------|---------------------|
| **Brand & story** | Hero “film strip” scroll experience, story section, emotional copy blocks |
| **Menu** | Full digital menu (20 pages) from Zomato CDN, carousel + fullscreen + keyboard |
| **Discovery** | Photo gallery, day/night comparison slider, “experience journey” cards |
| **Trust** | Animated review cards with highlighted keywords |
| **Actions** | Google Maps directions, Zomato book + listing, email, Instagram placeholders |
| **Feel** | Smooth scroll (Lenis), ambient music toggle, day/night theme, custom scrollbars |
| **Tech** | Fast static site (Vite + React), lazy-loaded sections, split JS chunks |

---

## Technology stack

| Layer | Choice |
|-------|--------|
| **Framework** | React 19 |
| **Build** | Vite 8 (`es2022` target), code-split chunks for **Framer Motion** and **Lenis** |
| **Styling** | Tailwind CSS 4 (`@tailwindcss/vite`) + global theme tokens in `src/index.css` |
| **Motion** | Framer Motion (sections, hero text, nav drawer, reviews, hovers) |
| **Scroll** | Lenis (smooth wheel + integration with hero scroll + navbar) |
| **Quality** | ESLint (React Hooks + Refresh) |

---

## Feature checklist (for pricing)

Tick each line as a line item when quoting maintenance, licensing, or future work.

### Global layout & chrome

- [ ] **Single-page app (SPA-style)** — All sections on one scrollable page with hash anchors (`#home`, `#menu`, …).
- [ ] **Sticky navigation** — Hidden during the tall hero; **slides in after ~4 viewport heights** of scroll (desktop + Lenis-aware).
- [ ] **Site header** — Logo, backdrop blur, theme-aware colors.
- [ ] **Desktop nav** — Seven items: Home, Menu, About, Gallery, Experience, Reviews, Contact; hover + active underline animation.
- [ ] **Mobile nav** — “Menu” toggle, animated panel (`AnimatePresence`), closes on link tap.
- [ ] **Scroll offset** — `scroll-margin-top` on sections so fixed nav doesn’t cover headings.
- [ ] **Wave dividers** — Decorative section separators (CSS).
- [ ] **Footer** — Brand line + tagline.

### Theme & atmosphere

- [ ] **Day / Night mode** — Toggle **“Night Glow” / “Day Mood”** on `<html>` + inner `theme-root`; full CSS variable palette (backgrounds, text, buttons, cards, footer, etc.).
- [ ] **Night overlay** — Extra gradient layer in evening mode.
- [ ] **Film grain / noise** — Fixed noise overlay (opacity differs in night mode).
- [ ] **Vignette & warm glow** — Inset shadow + radial highlight at top.
- [ ] **Custom scrollbars** — Themed thumb/track for **Firefox** (`scrollbar-color`) + **WebKit** (Chrome, Safari, Edge): pill thumb, no arrow buttons, day vs night colors.
- [ ] **Cursor glow** — Soft amber radial follows pointer (throttled with `requestAnimationFrame`).
- [ ] **Google Fonts** — Inter, Playfair Display, Caveat (with `preconnect` in `index.html`).

### Hero (`#home`)

- [ ] **Scroll-scrubbed “film”** — JPEG sequence from `public/Frames/ezgif-frame-001.jpg` … (auto-detects count up to 240 frames via **binary search**, then parallel preload with **progress %** on loading screen).
- [ ] **Canvas renderer** — Draws current frame with “cover” fit + DPR cap (2×); only redraws when frame index changes.
- [ ] **Scroll binding** — Progress tied to scroll position; works with **Lenis** or native scroll.
- [ ] **Micro-interaction** — Subtle vertical float on hero copy from scroll **velocity** (spring).
- [ ] **Branding** — Logo (PNG), headline word animation, supporting line, **Rating / For two / Opens** stats.
- [ ] **CTAs** — “View Menu” → `#menu`, “Book a Table” → `#contact`.
- [ ] **Loading gate** — Full-screen splash until frames are ready (logo + progress bar).

### Menu (`#menu`)

- [ ] **Single combined menu** — **20 pages** (10 food + 10 beverages URLs from Zomato CDN), one continuous carousel.
- [ ] **Carousel UI** — Prev/next overlay buttons, **dot indicators** (pill for active page).
- [ ] **Image presentation** — `object-contain` + `object-top` so menu text isn’t cropped; themed **menu viewer** stage (gradient background, day/night).
- [ ] **“Chef’s Recommendation”** badge on viewer.
- [ ] **Fullscreen / lightbox** — Tap page opens modal; **Escape** closes.
- [ ] **Lightbox navigation** — For menu URLs only: **prev/next on-screen**, **Arrow keys**, syncs carousel index + category state.
- [ ] **Keyboard** — When carousel container focused: **← / →** change page.
- [ ] **Accessibility** — `role="group"`, `aria-roledescription="carousel"`, labels on controls, `aria-current` on active dot.
- [ ] **Performance** — Lazy `loading` + `decoding="async"` on remote images.

### About (`#about`)

- [ ] **Two-column layout** — Image + story (stacks on small screens).
- [ ] **Parallax image** — `framer-motion` `useScroll` / `useTransform` on featured photo.
- [ ] **Caveat pull-quote** — Styled quote line.
- [ ] **Highlights card** — Three bullet rows (“Newly opened”, etc.) in a surface card.

### Gallery (`#gallery`)

- [ ] **12-photo grid** — Responsive **1 / 2 / 3 columns**, uniform **4:3** tiles, hover scale + gradient overlay.
- [ ] **Lightbox** — Click any tile for fullscreen (shared modal with menu).
- [ ] **Day → Night slider** — Range input crossfades two gallery images with **clip-path**; tall framed preview (`clamp` height).
- [ ] **Lazy images** — Same loading attributes as menu where applicable.

### Experience journey (`#experience`)

- [ ] **Horizontal strip** — Four cards (Arrival → Settle In → Served Fresh → Slow Unwind) with emoji, title, body.
- [ ] **Scrollable row** — `overflow-x-auto` on small/medium viewports + gradient “timeline” line on `md+`.
- [ ] **Card hover** — Light lift animation (`framer-motion`).

### Reviews (`#reviews`)

- [ ] **Three review cards** — Glass-style styling, backdrop blur.
- [ ] **Floating animation** — Gentle vertical loop per card (staggered duration).
- [ ] **Keyword highlights** — Words like “cozy”, “delicious”, “friendly” wrapped in colored `<mark>` (memoized rendering).
- [ ] **Star line** — Reveal animation on scroll into view.

### Contact (`#contact`)

- [ ] **Primary actions** — **Open in Google Maps** (lat/lng destination URL), **Book a table** (Zomato booking URL).
- [ ] **Secondary tiles** — Zomato listing, **mailto** placeholder (`hello@theleafcafe.in`), Instagram placeholder link.
- [ ] **Icons** — Inline SVGs (map, phone, mail, Instagram).
- [ ] **Motion** — Slight hover lift on tiles.

### Audio & controls (navbar)

- [ ] **Background music** — `<audio loop>` from **`/music.mp3`** (`public/music.mp3`); volume **0.25** when playing.
- [ ] **Default on** — Starts in “playing” intent with label **“Mute”**; respects browser autoplay rules + **first user gesture** retry if blocked.
- [ ] **Toggle** — **Jazz** / **Mute** pill; `aria-pressed`, `aria-label`.
- [ ] **Preload** — `preload="auto"` on audio for quicker start when allowed.

### SEO & PWA hints

- [ ] **Meta** — `description`, `theme-color`, `viewport`, `lang="en"`.
- [ ] **Title** — “The Leaf - Cafe and Brew”.
- [ ] **Favicon** — `/leaf-logo-official.png`.
- [ ] **DNS prefetch** — Zomato CDN (`b.zmtcdn.com`) for faster images.

### Performance & UX engineering

- [ ] **Route-level code split** — Main page content (`App.jsx`) loaded with `React.lazy` + `Suspense` after shell/hero.
- [ ] **Manual chunks** — Separate bundles for Framer Motion and Lenis.
- [ ] **Scroll on reload** — `history.scrollRestoration = 'manual'` + scroll-to-top + Lenis sync so refresh lands at **top of home**.
- [ ] **Navbar scroll updates** — Batched / deduped state to avoid redundant re-renders.

### Assets the owner must supply / verify

| Asset / config | Location / notes |
|----------------|------------------|
| **Hero frames** | `public/Frames/ezgif-frame-001.jpg` … (zero-padded 3 digits). Site detects how many exist. |
| **Logo** | `public/leaf-logo-official.png` |
| **Music** | `public/music.mp3` |
| **Menu & gallery URLs** | Hardcoded Zomato CDN URLs in `src/App.jsx` — replace if menu/photos change. |
| **Maps / Zomato / social** | Constants in `App.jsx` — update for new outlets or real Instagram. |
| **Email** | `mailto:hello@theleafcafe.in` — replace when live. |

---

## Scripts

```bash
npm install    # install dependencies
npm run dev    # local dev server (Vite)
npm run build  # production build → dist/
npm run preview # serve dist locally
npm run lint   # ESLint
```

---

## Suggested pricing dimensions (for you, not the owner)

When quoting, weight factors such as:

1. **Hero production** — Frame count, retouching, load time vs quality.
2. **Menu legal / accuracy** — Who owns rights to menu photography vs Zomato mirror.
3. **Ongoing content & CDN** — Zomato URLs, hero frames, `music.mp3`, gallery updates.
4. **Copy & localization** — All copy is English and cafe-specific; rewrites = extra.
5. **Hosting** — Static hosting (Netlify, Vercel, S3+CloudFront, etc.) is cheap; **domain + SSL** is recurring.

---

## License / handoff

Clarify with the buyer: **who owns the repo**, **who pays for hosting**, and **who updates** Zomato links, `music.mp3`, and hero frames after handoff.

---

*README generated to reflect the codebase as of the last update. If you add sections or integrations, extend the checklist so quotes stay aligned with reality.*
