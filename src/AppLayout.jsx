import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import NavbarWrapper from './components/NavbarWrapper.jsx'
import SiteNav from './components/SiteNav.jsx'
import HeroCanvasAnimation from './components/HeroCanvasAnimation.jsx'

const App = lazy(() => import('./App.jsx'))

/** Served from `public/music.mp3` (build → site root). */
const MUSIC_SRC = `${import.meta.env.BASE_URL}music.mp3`

export default function AppLayout() {
  const [eveningMode, setEveningMode] = useState(false)
  const [musicOn, setMusicOn] = useState(true)
  const audioRef = useRef(null)
  const [lenis, setLenis] = useState(null)

  useEffect(() => {
    const instance = new Lenis({ lerp: 0.08, smoothWheel: true })
    instance.scrollTo(0, { immediate: true })
    queueMicrotask(() => setLenis(instance))

    let rafId = 0
    let alive = true
    const raf = (time) => {
      if (!alive) return
      instance.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      alive = false
      cancelAnimationFrame(rafId)
      instance.destroy()
    }
  }, [])

  useEffect(() => {
    if (!lenis) return
    const id = requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      lenis.scrollTo(0, { immediate: true })
    })
    return () => cancelAnimationFrame(id)
  }, [lenis])

  useEffect(() => {
    document.documentElement.classList.toggle('theme-night', eveningMode)
    document.documentElement.classList.toggle('theme-day', !eveningMode)
  }, [eveningMode])

  useEffect(() => {
    if (!audioRef.current) return
    if (musicOn) {
      audioRef.current.volume = 0.25
      audioRef.current.play().catch(() => {})
    } else {
      audioRef.current.pause()
    }
  }, [musicOn])

  /** Browsers often block autoplay; first tap or key resumes if still paused while “on”. */
  useEffect(() => {
    if (!musicOn) return

    const resumeIfPaused = () => {
      const el = audioRef.current
      if (!el || !el.paused) return
      el.play().catch(() => {})
    }

    window.addEventListener('pointerdown', resumeIfPaused, { capture: true, passive: true })
    window.addEventListener('keydown', resumeIfPaused, { capture: true, passive: true })
    return () => {
      window.removeEventListener('pointerdown', resumeIfPaused, { capture: true })
      window.removeEventListener('keydown', resumeIfPaused, { capture: true })
    }
  }, [musicOn])

  return (
    <div className={`theme-root ${eveningMode ? 'theme-night' : 'theme-day'} relative min-h-screen`}>
      <audio ref={audioRef} loop preload="auto" src={MUSIC_SRC} />
      <div className="noise-overlay noise-drift" aria-hidden />
      <div className="pointer-events-none fixed inset-0 z-[2] shadow-[inset_0_0_120px_rgba(33,21,10,0.18)]" />
      {eveningMode && <div className="pointer-events-none fixed inset-0 z-[3] bg-[linear-gradient(180deg,rgba(111,78,55,0.14),rgba(31,61,43,0.3))]" />}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[4] h-[260px] bg-[radial-gradient(circle_at_30%_20%,rgba(255,210,157,0.55),transparent_60%)]" />

      <NavbarWrapper lenis={lenis}>
        <SiteNav eveningMode={eveningMode} setEveningMode={setEveningMode} musicOn={musicOn} setMusicOn={setMusicOn} />
      </NavbarWrapper>

      <HeroCanvasAnimation lenis={lenis} />

      <Suspense fallback={null}>
        <App />
      </Suspense>
    </div>
  )
}
