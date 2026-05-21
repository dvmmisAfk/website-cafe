import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useVelocity } from 'framer-motion'

const LOGO_SRC = '/leaf-logo-official.png'

const FRAMES_DIR = '/Frames/'
const FRAME_PREFIX = 'ezgif-frame-'
const FRAME_EXT = '.jpg'

const getFramePath = (i) => `${FRAMES_DIR}${FRAME_PREFIX}${String(i + 1).padStart(3, '0')}${FRAME_EXT}`

async function probeImage(src) {
  return await new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = src
  })
}

/** Smallest missing index after 0 — O(log n) probes vs O(n) sequential. */
async function detectFrameCountBinary(maxProbe = 240) {
  const maxIndex = maxProbe - 1
  const ok0 = await probeImage(getFramePath(0))
  if (!ok0) return 0

  let lo = 0
  let hi = maxIndex
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    const ok = await probeImage(getFramePath(mid))
    if (ok) lo = mid
    else hi = mid - 1
  }
  return lo + 1
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export default function HeroCanvasAnimation({ lenis }) {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)

  const [totalFrames, setTotalFrames] = useState(60)
  const [preloadProgress, setPreloadProgress] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const [showCanvas, setShowCanvas] = useState(false)

  const imagesRef = useRef([])

  const scrollProgress = useMotionValue(0)
  const smoothProgress = useSpring(scrollProgress, { stiffness: 80, damping: 25, restDelta: 0.001 })
  const velocity = useVelocity(smoothProgress)

  const floatY = useSpring(0, { stiffness: 120, damping: 22 })

  const heroWords = useMemo(() => ['Brewed', 'Calm.', 'Served', 'Warm.'], [])

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      const detected = await detectFrameCountBinary()
      if (cancelled) return

      const frames = detected > 0 ? detected : 1
      setTotalFrames(frames)

      imagesRef.current = new Array(frames)
      let loaded = 0
      let lastPct = -1
      const bumpProgress = () => {
        loaded += 1
        const pct = Math.round((loaded / frames) * 100)
        if (pct !== lastPct) {
          lastPct = pct
          setPreloadProgress(pct)
        }
      }

      await Promise.all(
        Array.from({ length: frames }, (_, i) => {
          return new Promise((resolve) => {
            const img = new Image()
            img.decoding = 'async'
            img.onload = () => {
              imagesRef.current[i] = img
              bumpProgress()
              resolve()
            }
            img.onerror = () => {
              bumpProgress()
              resolve()
            }
            img.src = getFramePath(i)
          })
        }),
      )

      if (!cancelled) {
        setIsReady(true)
        setShowCanvas(true)
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const compute = (scrollY) => {
      const rect = el.getBoundingClientRect()
      const top = rect.top + scrollY
      const sectionHeight = el.offsetHeight
      const viewH = window.innerHeight
      const travel = Math.max(1, sectionHeight - viewH)
      const raw = (scrollY - top) / travel
      scrollProgress.set(clamp(raw, 0, 1))
    }

    const getScrollY = () => {
      if (lenis) return lenis.scroll
      return window.scrollY || document.documentElement.scrollTop || 0
    }

    compute(getScrollY())

    if (lenis) {
      const onLenisScroll = ({ scroll }) => compute(scroll)
      lenis.on('scroll', onLenisScroll)
      return () => lenis.off('scroll', onLenisScroll)
    }

    const onScroll = () => compute(getScrollY())
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [lenis, scrollProgress])

  useEffect(() => {
    const unsubVelocity = velocity.on('change', (latest) => {
      const v = typeof latest === 'number' ? latest : 0
      const direction = v >= 0 ? -1 : 1
      const strength = clamp(Math.abs(v) * 120, 0, 1)
      floatY.set(direction * 10 * strength)
    })

    return () => {
      unsubVelocity()
    }
  }, [floatY, velocity])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let lastIndex = -1

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = parent.clientWidth
      const height = parent.clientHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const renderFrame = (index) => {
      const images = imagesRef.current
      const safeIndex = clamp(Math.floor(index), 0, Math.max(0, images.length - 1))
      const img = images[safeIndex]
      if (!img || !img.complete || img.naturalWidth === 0) return

      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return

      // Landscape-first "cover": fill full width, crop top/bottom as needed
      const scale = width / img.naturalWidth
      const scaledH = img.naturalHeight * scale
      const y = (height - scaledH) / 2

      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(img, 0, y, width, scaledH)
    }

    const tick = () => {
      const progress = smoothProgress.get()
      const maxIndex = Math.max(0, totalFrames - 1)
      const index = Math.floor(clamp(progress, 0, 1) * maxIndex)

      if (index !== lastIndex) {
        lastIndex = index
        renderFrame(index)
      }

      raf = requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)

    if (isReady && showCanvas) {
      renderFrame(0)
      raf = requestAnimationFrame(tick)
    }

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [isReady, showCanvas, smoothProgress, totalFrames])

  return (
    <section ref={sectionRef} id="home" className="relative z-[6] h-[400vh] bg-[#1a0a02]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#1a0a02]">
        {!isReady && (
          <div className="fixed inset-0 z-[250] grid place-items-center bg-[#1a0a02] px-6 text-center text-[#f5f1ea]">
            <div className="w-full max-w-md space-y-5">
              <div className="mx-auto flex h-16 w-16 items-center justify-center text-[#a3b18a]" aria-hidden>
                <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_4px_12px_rgba(163,177,138,0.35)]" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M32 52c-14-8-20-24-14-38 6-14 22-18 34-10 10 6 14 22 4 34-6 8-16 14-24 14z"
                    fill="#5a7a4e"
                    stroke="#c47a2e"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path d="M32 48c-10-6-14-18-10-28 4-10 14-12 22-6 6 4 8 14 2 22-4 6-10 10-14 12z" fill="#a3b18a" opacity="0.95" />
                  <path d="M32 52V36" stroke="#f5f1ea" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
                </svg>
              </div>
              <img src={LOGO_SRC} alt="The Leaf" className="mx-auto h-14 w-auto object-contain" decoding="async" fetchPriority="high" />
              <div className="space-y-2">
                <p className="font-['Playfair_Display',serif] text-xl tracking-tight text-[#f5f1ea] md:text-2xl">Brewing your experience</p>
                <p className="text-xs tracking-[0.28em] text-[#f5f1ea]/70">Steeping frames and ambience — {preloadProgress}%</p>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-[#6b8f5e] to-[#c47a2e]" style={{ width: `${preloadProgress}%` }} />
              </div>
            </div>
          </div>
        )}

        <div className="relative h-full w-full">
          {showCanvas && (
            <div className="pointer-events-none absolute inset-0 z-0">
              <canvas
                ref={canvasRef}
                className="block h-full w-full"
                style={{ background: 'transparent' }}
              />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(to_right,rgba(26,10,2,0.88)_0%,rgba(26,10,2,0.42)_40%,rgba(26,10,2,0.08)_72%,rgba(26,10,2,0)_100%)]" />

          <motion.div
            style={{ y: floatY }}
            className="relative z-10 flex h-full w-full items-center px-6 py-16 md:px-12"
          >
            <div className="mx-auto w-full max-w-[640px] space-y-6 text-left text-[#f5f1ea] lg:mx-0">
              <img src={LOGO_SRC} alt="The Leaf logo" className="h-16 w-auto object-contain md:h-20" decoding="async" fetchPriority="high" />
              <h1 className="text-5xl leading-tight md:text-6xl">
                {heroWords.map((word, index) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.15 + index * 0.12, ease: 'easeInOut' }}
                    className="mr-3 inline-block"
                  >
                    {word}
                  </motion.span>
                ))}
              </h1>
              <p className="max-w-xl text-base text-[#f3e7d8] md:text-lg">
                A warm, cinematic entry into The Leaf — where amber light, rich espresso tones, and slow evenings meet.
              </p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <a
                  href="#menu"
                  className="pointer-events-auto inline-flex items-center justify-center rounded-full bg-[#f5f1ea] px-6 py-3 text-sm font-semibold text-[#1f3d2b] shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:scale-105"
                >
                  View Menu
                </a>
                <a
                  href="#contact"
                  className="pointer-events-auto inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-[#f5f1ea] transition-transform duration-300 hover:scale-105"
                >
                  Book a Table
                </a>
              </div>
              <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-sm text-[#f3e7d8]">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#f5f1ea]/70">Rating</p>
                  <p className="text-lg font-semibold text-[#f5f1ea]">4.5</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#f5f1ea]/70">For two</p>
                  <p className="text-lg font-semibold text-[#f5f1ea]">₹1000</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#f5f1ea]/70">Opens</p>
                  <p className="text-lg font-semibold text-[#f5f1ea]">11 AM</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
