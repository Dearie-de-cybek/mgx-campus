'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const NAV_LINKS = [
  { label: 'About',       href: '#about' },
  { label: 'Focus Areas', href: '#focus' },
  { label: 'Research',    href: '#research' },
  { label: 'Ventures',    href: '#ventures' },
  { label: 'Community',   href: '#community' },
]

export default function Navbar() {
  const [scrolled, setScrolled]   = useState(false)
  const [menuOpen, setMenuOpen]   = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={[
        'fixed top-0 left-0 right-0 z-50 h-[68px] transition-all duration-500',
        scrolled
          ? 'bg-mgx-white/90 backdrop-blur-lg border-b border-gray-200 shadow-sm'
          : 'bg-transparent border-b border-transparent',
      ].join(' ')}
      aria-label="Main navigation"
    >
      {/* ── Inner container — relative so absolute children resolve to it ── */}
      <div className="relative max-w-[1400px] mx-auto px-6 md:px-10 h-full flex items-center">

        {/* Logo — far left */}
        <Link
          href="/"
          className="flex items-baseline gap-2 shrink-0 z-10"
          aria-label="MGX Campus"
        >
          <span className="text-accent font-bold text-[18px] tracking-[0.1em]">MGX</span>
          <span className="w-px h-3 bg-gray-300 inline-block" />
          <span className="text-gray-500 font-medium text-[10px] tracking-[0.2em] uppercase">
            Campus
          </span>
        </Link>

        {/* Nav links — absolutely centered to the full nav bar */}
        <ul className="hidden md:flex items-center gap-7 absolute left-1/2 -translate-x-1/2 list-none">
          {NAV_LINKS.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                className="text-[13px] font-medium tracking-wide text-gray-500 hover:text-mgx-black transition-colors duration-200"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right side — CTA + hamburger */}
        <div className="ml-auto flex items-center gap-3 z-10">
          {/* Apply CTA — desktop */}
          <a
            href="#apply"
            className="hidden md:inline-flex items-center px-5 py-2.5 rounded-sm bg-accent text-white text-[11px] font-bold tracking-[0.1em] uppercase hover:bg-accent-dark transition-colors duration-200 shadow-sm active:scale-[0.98]"
          >
            Apply Now
          </a>

          {/* Hamburger — mobile */}
          <button
            className="md:hidden flex flex-col gap-[5px] p-2 -mr-2"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
          >
            <span
              className={`block w-[22px] h-[1.5px] bg-mgx-black transition-all duration-300 origin-center ${menuOpen ? 'rotate-45 translate-y-[6.5px]' : ''}`}
            />
            <span
              className={`block w-[22px] h-[1.5px] bg-mgx-black transition-all duration-200 ${menuOpen ? 'opacity-0 scale-x-0' : ''}`}
            />
            <span
              className={`block w-[22px] h-[1.5px] bg-mgx-black transition-all duration-300 origin-center ${menuOpen ? '-rotate-45 -translate-y-[6.5px]' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="bg-mgx-white border-b border-gray-200 px-6 py-5 flex flex-col gap-4">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              className="text-[14px] font-medium text-gray-700 hover:text-mgx-black transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
          <a
            href="#apply"
            className="mt-1 self-start px-5 py-2.5 rounded-sm bg-accent text-white text-[11px] font-bold tracking-[0.1em] uppercase hover:bg-accent-dark transition-colors duration-200 active:scale-[0.98]"
            onClick={() => setMenuOpen(false)}
          >
            Apply Now
          </a>
        </div>
      </div>
    </nav>
  )
}
