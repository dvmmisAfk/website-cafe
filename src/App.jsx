import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

/** All menu page images in order (food, then beverages). */
const MENU_SLIDES = [
  'https://b.zmtcdn.com/data/menus/443/22286443/068dbf1b17b43768a873c1e6103c48db.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/1907dfd50d1201ae58193bbbaacb706c.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/219e0941f993fbfe67237ccfb57cdee2.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/37d01d2a6ba8073bc70055e13cec0025.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/4133dd908534759278d54f50b7253c5c.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/5e12379d98f51e0adc7fc217e5348b99.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/7bddfdd4017c48176c8d8d48d1a491b5.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/7eb3702c45912184e2fe5547ba4fdc0d.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/8630330e067ffe60e23a4ab88b0df65f.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/88feeb694661b9ce0e82cffb9ee62de8.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/958d76d6d4c7532aa3a6350f4a819eaa.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/987460401b47a52cc872f355f27fe746.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/9c3d0622f678fcfcb2b2c7a4298d6e83.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/a573845f748bdf1603e54c9d371c3e84.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/ba29386f6eb51f28b6e86328b45d61c7.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/c967d6868f2305c5e3b9e0b68e4651de.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/d8bf2b226178143ebae390255f196e5f.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/d935c46a02eb22d0d9102c839204735d.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/f5df9815c899b01b6270dfff64ef9fe8.jpg',
  'https://b.zmtcdn.com/data/menus/443/22286443/fd8acfe780140e09c03cb89523e604ed.jpg',
]

function findMenuPageContext(url) {
  if (!url) return null
  const idx = MENU_SLIDES.indexOf(url)
  if (idx < 0) return null
  return { idx, urls: MENU_SLIDES }
}

/** `direction`: `'prev'` | `'next'`. Returns null if `url` is not a menu page. */
function stepMenuPage(url, direction) {
  const ctx = findMenuPageContext(url)
  if (!ctx) return null
  const n = ctx.urls.length
  const newIdx = direction === 'prev' ? (ctx.idx - 1 + n) % n : (ctx.idx + 1) % n
  return { idx: newIdx, url: ctx.urls[newIdx] }
}

const sectionFade = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.55, ease: 'easeOut' },
}

const KEYWORD_STYLES = { cozy: '#f8d9ac', delicious: '#d8f7cf', friendly: '#c9ecff' }

const galleryImages = [
  'https://b.zmtcdn.com/data/pictures/3/22286443/2db91e44474841df279bc29ba94d3417.jpg',
  'https://b.zmtcdn.com/data/pictures/3/22286443/63248db79942aec077ea51d5d4fd149a.jpg',
  'https://b.zmtcdn.com/data/pictures/3/22286443/70c935e45a9aba4720186653abcae125.jpg',
  'https://b.zmtcdn.com/data/pictures/3/22286443/78e380c904844d97bf4812b34182e447.jpg',
  'https://b.zmtcdn.com/data/pictures/3/22286443/a4fefce9af44fe995e5a73aa3bdb3aca.jpg',
  'https://b.zmtcdn.com/data/pictures/3/22286443/cdb11c65df557dc35de5f98c2d09101d.jpg',
  'https://b.zmtcdn.com/data/pictures/3/22286443/f90453e260dc610fc39feb64f3ff7302.jpg',
  'https://b.zmtcdn.com/data/pictures/chains/3/22286443/0606d7c5d9f127160f76b62007241209.jpg',
  'https://b.zmtcdn.com/data/pictures/chains/3/22286443/067278481fec3eddae7047544a212026.jpg',
  'https://b.zmtcdn.com/data/pictures/chains/3/22286443/111e7ac12ccc6961a654311725868f1d.jpg',
  'https://b.zmtcdn.com/data/pictures/chains/3/22286443/33e680bee085d6138f2605a8fc3920a1.jpg',
  'https://b.zmtcdn.com/data/pictures/chains/3/22286443/57c9e3e50c0bb236a82c248aa3bf5a30.jpg',
]

const reviews = [
  'The vibe is incredibly cozy, and the pasta is unforgettable.',
  'Every dish tastes delicious and beautifully plated.',
  'The friendly staff made our evening feel personal and warm.',
]

const imgLazy = { loading: 'lazy', decoding: 'async' }

const experienceScenes = [
  {
    step: '01',
    title: 'The Welcome',
    lead: 'Light, texture, aroma',
    body:
      'Step inside and let the noise of the street fall away—soft amber pools on wood, a whisper of jazz, and the first curl of coffee that promises you’re exactly where you should be.',
    emoji: '🌿',
  },
  {
    step: '02',
    title: 'Your Corner',
    lead: 'Settle, sip, exhale',
    body:
      'Slip into linen-soft seating while the room finds its rhythm. Friendly hands, unhurried pours, and small details—chilled glass, warm bread—make the table feel like yours alone.',
    emoji: '🎼',
  },
  {
    step: '03',
    title: 'Plates & Pours',
    lead: 'Craft on every course',
    body:
      'From the first garnish to the last spoonful, dishes arrive as little events—honest comfort, careful plating, and aromas that pull the whole table into the same moment.',
    emoji: '🍽️',
  },
  {
    step: '04',
    title: 'The Long Goodbye',
    lead: 'Linger in the glow',
    body:
      'Let dessert arrive like a encore: low light, easy laughter, one more sip. Leave with the kind of calm that follows a night spent slowly—and already planning your return.',
    emoji: '🌙',
  },
]

const MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=23.2111980264,77.4365578883'
const ZOMATO_BOOK_URL = 'https://www.zomato.com/bhopal/the-leaf-1-arera-colony/book'
const ZOMATO_LISTING_URL = 'https://www.zomato.com/bhopal/the-leaf-1-arera-colony'
/** Replace with your public inbox when ready. */
const CONTACT_MAILTO = 'mailto:hello@theleafcafe.in'
/** Replace with your profile URL when ready. */
const CONTACT_INSTAGRAM_URL = 'https://www.instagram.com/'

function IconMapPin({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M12 21s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10Z" strokeLinejoin="round" />
      <circle cx="12" cy="11" r="2.25" />
    </svg>
  )
}

function IconPhone({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M22 16.92v2.5a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 3h2.5a2 2 0 0 1 2 1.72c.12.86.33 1.7.62 2.5a2 2 0 0 1-.45 2.11L8.09 10.9a16 16 0 0 0 6 6l1.57-1.57a2 2 0 0 1 2.11-.45c.8.29 1.64.5 2.5.62A2 2 0 0 1 22 16.92Z"
      />
    </svg>
  )
}

function IconMail({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M4 6h16v12H4V6Z" strokeLinejoin="round" />
      <path d="m4 7 8 6 8-6" strokeLinecap="round" />
    </svg>
  )
}

function IconInstagram({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="4" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3.25" />
      <path d="M17.5 6.5h.01" strokeLinecap="round" />
    </svg>
  )
}

function IconChevronLeft({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function IconChevronRight({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

function Container({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-6 md:px-12 ${className}`}>{children}</div>
}

function SectionShell({ id, title, subtitle, children, align = 'left' }) {
  const centered = align === 'center'
  return (
    <section id={id} className="py-24">
      <Container className={`space-y-8 ${centered ? 'flex flex-col items-center' : ''}`}>
        <div className={`space-y-3 ${centered ? 'text-center' : 'text-left'}`}>
          <h2 className="section-title text-3xl md:text-4xl">{title}</h2>
          {subtitle && (
            <p className={`section-subtitle max-w-2xl text-base md:text-lg ${centered ? 'mx-auto' : ''}`}>{subtitle}</p>
          )}
        </div>
        {centered ? <div className="flex w-full justify-center">{children}</div> : children}
      </Container>
    </section>
  )
}

const ReviewBody = memo(function ReviewBody({ review }) {
  const nodes = useMemo(() => {
    return review.split(' ').map((word, index) => {
      const plain = word.toLowerCase().replace(/[.,]/g, '')
      return KEYWORD_STYLES[plain] ? (
        <mark
          key={`${plain}-${index}`}
          style={{ backgroundColor: KEYWORD_STYLES[plain] }}
          className="review-keyword rounded px-1"
        >
          {word}{' '}
        </mark>
      ) : (
        `${word} `
      )
    })
  }, [review])
  return <p className="text-base leading-relaxed text-on-surface">{nodes}</p>
})

export default function App() {
  const aboutImageRef = useRef(null)
  const [menuPageIndex, setMenuPageIndex] = useState(0)
  const [galleryFocus, setGalleryFocus] = useState(null)
  const [dayNight, setDayNight] = useState(50)

  const { scrollYProgress: aboutScroll } = useScroll({
    target: aboutImageRef,
    offset: ['start end', 'end start'],
  })
  const aboutImageY = useTransform(aboutScroll, [0, 1], ['-6%', '6%'])

  const menuSlides = MENU_SLIDES
  const menuSlideCount = menuSlides.length
  const menuIndex = Math.min(menuPageIndex, Math.max(0, menuSlideCount - 1))
  const currentMenuPage = menuSlides[menuIndex] ?? menuSlides[0]

  const goMenuPrev = () => {
    setMenuPageIndex((i) => (i - 1 + menuSlideCount) % menuSlideCount)
  }

  const goMenuNext = () => {
    setMenuPageIndex((i) => (i + 1) % menuSlideCount)
  }

  const onMenuCarouselKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goMenuPrev()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goMenuNext()
    }
  }

  const expandedMenuCtx = galleryFocus ? findMenuPageContext(galleryFocus) : null

  const applyMenuStep = useCallback(
    (direction) => {
      const next = stepMenuPage(galleryFocus, direction)
      if (!next) return
      setMenuPageIndex(next.idx)
      setGalleryFocus(next.url)
    },
    [galleryFocus],
  )

  useEffect(() => {
    if (!galleryFocus) return

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setGalleryFocus(null)
        return
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        if (!findMenuPageContext(galleryFocus)) return
        event.preventDefault()
        applyMenuStep(event.key === 'ArrowLeft' ? 'prev' : 'next')
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [galleryFocus, applyMenuStep])

  return (
    <>
      <div className="wave-divider" />

      <motion.div {...sectionFade}>
        <SectionShell
          id="menu"
          title="The Leaf Full Menu"
          subtitle="Flip through the live menu pages—arrows on the card, dots below, or ← → when this block is focused. Tap the page for fullscreen."
        >
          <div
            className="relative mx-auto w-full max-w-2xl outline-none sm:max-w-3xl"
            tabIndex={0}
            role="group"
            aria-roledescription="carousel"
            aria-label={`Menu, page ${menuIndex + 1} of ${menuSlideCount}`}
            onKeyDown={onMenuCarouselKeyDown}
          >
            <motion.article className="surface-card group/menu relative overflow-hidden rounded-3xl text-left shadow-[var(--theme-surface-shadow)]">
              <div className="menu-viewer-stage relative">
                <span className="absolute left-3 top-3 z-20 rounded-full bg-[#d4a373] px-3 py-1 text-xs font-semibold text-[#1f3d2b] shadow-sm">
                  Chef&apos;s Recommendation
                </span>

                <button
                  type="button"
                  aria-label="Previous menu page"
                  onClick={(e) => {
                    e.stopPropagation()
                    goMenuPrev()
                  }}
                  className="absolute left-2 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#1f3d2b]/90 text-[#f5f1ea] shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-transform duration-200 hover:scale-105 hover:bg-[#1f3d2b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a373] sm:left-3"
                >
                  <IconChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next menu page"
                  onClick={(e) => {
                    e.stopPropagation()
                    goMenuNext()
                  }}
                  className="absolute right-2 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#1f3d2b]/90 text-[#f5f1ea] shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-transform duration-200 hover:scale-105 hover:bg-[#1f3d2b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a373] sm:right-3"
                >
                  <IconChevronRight className="h-6 w-6" />
                </button>

                <button
                  type="button"
                  className="group/img relative flex min-h-[min(46vh,400px)] w-full cursor-zoom-in items-start justify-center px-3 pb-3 pt-14 sm:min-h-[min(52vh,480px)] sm:px-5 sm:pb-5 sm:pt-16"
                  onClick={() => setGalleryFocus(currentMenuPage)}
                >
                  <motion.img
                    key={currentMenuPage}
                    initial={{ opacity: 0.88 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.22 }}
                    src={currentMenuPage}
                    alt={`Menu page ${menuIndex + 1} of ${menuSlideCount}`}
                    className="max-h-[min(68vh,640px)] w-full object-contain object-top shadow-[0_2px_12px_rgba(31,61,43,0.08)] transition-transform duration-300 ease-out group-hover/img:scale-[1.015]"
                    draggable={false}
                    {...imgLazy}
                  />
                </button>

                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(31,61,43,0.06))] opacity-0 transition-opacity duration-300 group-hover/menu:opacity-100" />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[color:var(--theme-surface-border)] px-3 py-3 sm:gap-2.5" aria-label="Choose menu page">
                {menuSlides.map((_, i) => (
                  <button
                    key={`menu-dot-${i}`}
                    type="button"
                    aria-label={`Menu page ${i + 1}`}
                    aria-current={i === menuIndex ? 'true' : undefined}
                    onClick={(e) => {
                      e.stopPropagation()
                      setMenuPageIndex(i)
                    }}
                    className={`h-2 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a373] ${
                      i === menuIndex ? 'w-8 bg-[#d4a373]' : 'w-2 bg-[#d4a373]/30 hover:bg-[#d4a373]/55'
                    }`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--theme-surface-border)] px-4 py-4 sm:px-5">
                <p className="text-base section-title">
                  Page {menuIndex + 1} of {menuSlideCount}
                </p>
                <span className="section-subtitle text-sm">Tap page to enlarge</span>
              </div>
            </motion.article>
          </div>
        </SectionShell>
      </motion.div>

      <div className="wave-divider wave-alt" />

      <motion.div {...sectionFade}>
        <SectionShell id="about" title="Our Story" subtitle="A warm neighborhood space designed to feel like a second living room, with coffee, comfort, and slow moments.">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <motion.div ref={aboutImageRef} className="relative h-[420px] overflow-hidden rounded-3xl">
              <motion.img
                src={galleryImages[3]}
                alt="The Leaf storytelling ambience"
                className="h-full w-full object-cover"
                style={{ y: aboutImageY }}
                {...imgLazy}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
            </motion.div>
            <div className="space-y-5 text-left text-base leading-relaxed text-body md:text-lg">
              <p>The Leaf began with one simple belief: a cafe should feel like a pause button for your day.</p>
              <p>From soft lighting to handcrafted plates, every detail is intentionally warm, minimal, and grounded in nature.</p>
              <p className="font-['Caveat'] text-3xl text-quote">&quot;Come for coffee, stay for comfort.&quot;</p>
              <div className="surface-card space-y-4 rounded-2xl p-6">
                {['Newly opened', 'Customer love', 'Top-rated cafe'].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 border-b border-[color:var(--theme-surface-border)] pb-4 last:border-b-0 last:pb-0"
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#a3b18a]" />
                    <p className="text-base text-on-surface md:text-lg">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionShell>
      </motion.div>

      <motion.div {...sectionFade}>
        <SectionShell id="gallery" title="Gallery" subtitle="A living visual diary of The Leaf, with warm hover tones and smooth fullscreen previews.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryImages.map((image) => (
              <button
                key={image}
                type="button"
                className="group relative aspect-[4/3] w-full min-h-0 overflow-hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a373]"
                onClick={() => setGalleryFocus(image)}
              >
                <img
                  src={image}
                  alt="Cafe mood"
                  className="h-full w-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                  {...imgLazy}
                />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(111,78,55,0.35))] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </button>
            ))}
          </div>
          <div className="space-y-3">
            <p className="text-sm text-eyebrow">Day → Night cafe vibe</p>
            <input
              type="range"
              min="0"
              max="100"
              value={dayNight}
              onChange={(event) => setDayNight(Number(event.target.value))}
              className="w-full accent-[#d4a373]"
              aria-label="Blend between day and night gallery photos"
            />
            <div className="relative mx-auto h-[clamp(17.5rem,48vw,38rem)] w-full max-w-5xl overflow-hidden rounded-2xl border border-[#d4a373]/30">
              <img
                src={galleryImages[1]}
                alt="Day cafe"
                className="absolute inset-0 h-full w-full object-cover object-center"
                style={{ clipPath: `inset(0 ${100 - dayNight}% 0 0)` }}
                {...imgLazy}
              />
              <img
                src={galleryImages[2]}
                alt="Night cafe"
                className="absolute inset-0 h-full w-full object-cover object-center"
                style={{ clipPath: `inset(0 0 0 ${dayNight}%)` }}
                {...imgLazy}
              />
            </div>
          </div>
        </SectionShell>
      </motion.div>

      <motion.div {...sectionFade}>
        <SectionShell
          id="experience"
          title="Experience Journey"
          subtitle="Four moments that trace an evening at The Leaf—from first step through the door to the last warm glow before you go."
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:gap-8">
            {experienceScenes.map((scene) => (
              <motion.article
                key={scene.step}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="surface-card flex h-full flex-col rounded-2xl border border-[color:var(--theme-surface-border)] p-6 shadow-[var(--theme-surface-shadow)] sm:p-7"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className="inline-flex items-center rounded-full border border-[color:var(--theme-surface-border)] bg-[#d4a373]/14 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-eyebrow">
                    {scene.step}
                  </span>
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4a373]/25 to-[#a3b18a]/20 text-2xl shadow-inner"
                    aria-hidden
                  >
                    {scene.emoji}
                  </span>
                </div>
                <h3 className="section-title text-xl leading-snug sm:text-2xl">{scene.title}</h3>
                <p className="mt-1 text-sm font-medium italic text-eyebrow opacity-95">{scene.lead}</p>
                <p className="mt-4 text-sm leading-relaxed text-body sm:text-base">{scene.body}</p>
              </motion.article>
            ))}
          </div>
        </SectionShell>
      </motion.div>

      <motion.div {...sectionFade}>
        <SectionShell id="reviews" title="Guest Reviews" subtitle="Floating glass cards with soft edge glow and warm sentiment highlights.">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {reviews.map((review, idx) => (
              <motion.article
                key={review}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4 + idx, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ y: -8 }}
                className="review-card h-full rounded-2xl p-6 backdrop-blur-md"
              >
                <ReviewBody review={review} />
                <motion.p initial={{ width: 0 }} whileInView={{ width: 'auto' }} viewport={{ once: true }} className="mt-5 overflow-hidden whitespace-nowrap tracking-[0.3em] text-[#d4a373]">
                  ★★★★★
                </motion.p>
              </motion.article>
            ))}
          </div>
        </SectionShell>
      </motion.div>

      <motion.div {...sectionFade}>
        <SectionShell
          id="contact"
          align="center"
          title="Contact"
          subtitle="Directions and quick ways to reach The Leaf in Arera Colony, Bhopal."
        >
          <div className="surface-card w-full max-w-3xl rounded-2xl border border-[#d4a373]/25 p-6 text-center shadow-[0_14px_34px_rgba(111,78,55,0.1)] md:p-8">
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              <a
                href={MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#6f4e37]/20 bg-[#1f3d2b] px-5 py-3.5 text-center text-sm font-semibold text-[#f5f1ea] shadow-[0_10px_28px_rgba(31,61,43,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(31,61,43,0.35)]"
              >
                <IconMapPin className="h-5 w-5 shrink-0 opacity-90" />
                Open in Google Maps
              </a>
              <a
                href={ZOMATO_BOOK_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#d4a373]/40 bg-[#f5f1ea] px-5 py-3.5 text-center text-sm font-semibold text-[#1f3d2b] shadow-[0_8px_24px_rgba(111,78,55,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(212,163,115,0.35)]"
              >
                Book a table
              </a>
            </div>

            <div className="mt-8 border-t border-[color:var(--theme-surface-border)] pt-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-eyebrow">Connect</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-eyebrow opacity-90">
                Phone and listing on Zomato, email for inquiries, social for updates.
              </p>
              <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3">
                <motion.a
                  href={ZOMATO_LISTING_URL}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="contact-tile px-3 py-4 hover:shadow-[0_12px_28px_rgba(111,78,55,0.18)]"
                  aria-label="The Leaf on Zomato (phone & details)"
                >
                  <IconPhone className="h-6 w-6 shrink-0" />
                  <span className="text-center text-[10px] font-medium uppercase tracking-wider text-eyebrow">Zomato</span>
                </motion.a>
                <motion.a
                  href={CONTACT_MAILTO}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="contact-tile px-3 py-4 hover:shadow-[0_12px_28px_rgba(111,78,55,0.18)]"
                  aria-label="Email The Leaf"
                >
                  <IconMail className="h-6 w-6 shrink-0" />
                  <span className="text-center text-[10px] font-medium uppercase tracking-wider text-eyebrow">Email</span>
                </motion.a>
                <motion.a
                  href={CONTACT_INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="contact-tile px-3 py-4 hover:shadow-[0_12px_28px_rgba(111,78,55,0.18)]"
                  aria-label="The Leaf on Instagram"
                >
                  <IconInstagram className="h-6 w-6 shrink-0" />
                  <span className="text-center text-[10px] font-medium uppercase tracking-wider text-eyebrow">Instagram</span>
                </motion.a>
              </div>
            </div>
          </div>
        </SectionShell>
      </motion.div>

      {galleryFocus && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Expanded image">
          <button
            type="button"
            className="absolute inset-0 bg-black/80"
            aria-label="Close expanded view"
            onClick={() => setGalleryFocus(null)}
          />
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 flex h-[90vh] w-full max-w-6xl items-center justify-center overflow-auto rounded-2xl border border-[#d4a373]/40 bg-[#1f1a16]/60 p-3 sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            {expandedMenuCtx && (
              <>
                <button
                  type="button"
                  aria-label="Previous menu page"
                  className="absolute left-2 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1f3d2b]/92 text-[#f5f1ea] shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:scale-105 hover:bg-[#1f3d2b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a373] sm:left-4"
                  onClick={(event) => {
                    event.stopPropagation()
                    applyMenuStep('prev')
                  }}
                >
                  <IconChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next menu page"
                  className="absolute right-2 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1f3d2b]/92 text-[#f5f1ea] shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:scale-105 hover:bg-[#1f3d2b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a373] sm:right-4"
                  onClick={(event) => {
                    event.stopPropagation()
                    applyMenuStep('next')
                  }}
                >
                  <IconChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
            <img
              src={galleryFocus}
              alt={
                expandedMenuCtx
                  ? `Menu page ${expandedMenuCtx.idx + 1} of ${expandedMenuCtx.urls.length}`
                  : 'Expanded gallery view'
              }
              className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain"
              decoding="async"
              draggable={false}
            />
          </motion.div>
        </div>
      )}

      <footer className="site-footer py-12">
        <Container className="flex flex-col gap-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
          <p className="site-footer-title text-sm font-medium">The Leaf — Cafe and Brew</p>
          <p className="site-footer-muted text-sm">Crafted with warmth, served with calm.</p>
        </Container>
      </footer>
    </>
  )
}
