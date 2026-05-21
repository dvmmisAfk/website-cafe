import { useEffect, useRef, useState } from 'react'

export default function NavbarWrapper({ children, lenis }) {
  const [visible, setVisible] = useState(false)
  const visibleRef = useRef(false)

  useEffect(() => {
    const heroHeight = window.innerHeight * 4
    const compute = (scrollY) => {
      const next = scrollY >= heroHeight - window.innerHeight * 0.1
      if (next !== visibleRef.current) {
        visibleRef.current = next
        setVisible(next)
      }
    }

    if (lenis) {
      const onLenisScroll = ({ scroll }) => compute(scroll)
      lenis.on('scroll', onLenisScroll)
      compute(lenis.scroll)
      return () => lenis.off('scroll', onLenisScroll)
    }

    const onScroll = () => compute(window.scrollY)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [lenis])

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        width: '100%',
        zIndex: 100,
        transform: visible ? 'translateY(0)' : 'translateY(-110%)',
        transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {children}
    </nav>
  )
}
