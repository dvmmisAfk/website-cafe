import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const LOGO_SRC = '/leaf-logo-official.png'

const navItems = ['Home', 'Menu', 'About', 'Gallery', 'Experience', 'Reviews', 'Contact']

function PillButton({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`theme-btn rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 ease-in-out hover:scale-105 ${className}`}
    >
      {children}
    </button>
  )
}

export default function SiteNav({ eveningMode, setEveningMode, musicOn, setMusicOn }) {
  const [activeNav, setActiveNav] = useState('Home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="site-header backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-6 py-4 md:px-12">
        <a href="#home" className="logo-badge inline-flex items-center rounded-xl px-2 py-1">
          <img src={LOGO_SRC} alt="The Leaf official logo" className="logo-image h-10 w-auto object-contain md:h-12" decoding="async" />
        </a>
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              onMouseEnter={() => setActiveNav(item)}
              onClick={() => setActiveNav(item)}
              className={`nav-link group relative rounded-full px-4 py-2 text-sm transition-all duration-300 ease-in-out ${
                activeNav === item ? 'is-active' : ''
              }`}
            >
              {item}
              <span
                className={`absolute bottom-1 left-4 h-[2px] transition-all duration-300 ease-in-out ${
                  activeNav === item ? 'w-[calc(100%-2rem)]' : 'w-0 group-hover:w-[calc(100%-2rem)]'
                }`}
              />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <PillButton onClick={() => setEveningMode((v) => !v)}>{eveningMode ? 'Day Mood' : 'Night Glow'}</PillButton>
          <PillButton
            type="button"
            aria-pressed={musicOn}
            aria-label={musicOn ? 'Mute background music' : 'Play background music'}
            onClick={() => setMusicOn((v) => !v)}
          >
            {musicOn ? 'Mute' : 'Jazz'}
          </PillButton>
          <button
            type="button"
            className="mobile-toggle rounded-full px-3 py-2 text-sm lg:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            Menu
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mobile-menu border-t border-black/10 lg:hidden"
          >
            <div className="mx-auto flex w-full max-w-[1200px] flex-wrap gap-2 px-6 py-3 md:px-12">
              {navItems.map((item) => (
                <a
                  key={`mobile-${item}`}
                  href={`#${item.toLowerCase()}`}
                  className="mobile-link rounded-full px-4 py-2 text-sm"
                  onClick={() => {
                    setActiveNav(item)
                    setMobileMenuOpen(false)
                  }}
                >
                  {item}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
