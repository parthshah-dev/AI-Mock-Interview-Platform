import { useState, useEffect } from 'react'
import Button from './common/Button'

export default function Navbar({ onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Why PrepBuddy', href: '#why-prepbuddy' },
    { label: 'FAQ', href: '#faq' },
  ]

  const handleLinkClick = (e, href) => {
    if (href.startsWith('#')) {
      if (window.location.pathname !== '/') {
        if (onNavigate) {
          e.preventDefault()
          onNavigate('/' + href)
        }
      }
    }
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#070B1D]/85 backdrop-blur-xl border-b border-violet-500/15 shadow-lg shadow-black/40 py-3.5'
          : 'bg-[#070B1D]/50 backdrop-blur-md border-b border-violet-500/10 py-4.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <a
          href="/"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault()
              onNavigate('/')
            }
          }}
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-lg"
        >
          <img
            src="/logo.png"
            alt="PrepBuddy"
            className="h-9 sm:h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </a>

        <nav className="hidden md:flex items-center gap-1.5 lg:gap-2 px-3 py-1.5 rounded-full bg-[#0B1025]/60 border border-violet-500/15 backdrop-blur-md">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="px-3.5 py-1.5 text-sm font-medium text-[#B6C0D4] hover:text-white hover:bg-white/5 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Button
            href="/login"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/login')
              }
            }}
          >
            Sign In
          </Button>
          <Button
            href="/register"
            variant="primary"
            size="sm"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/register')
              }
            }}
          >
            Get Started
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl text-[#B6C0D4] hover:text-white hover:bg-white/5 border border-violet-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#070B1D]/95 backdrop-blur-2xl border-b border-violet-500/20 px-4 pt-3 pb-6 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  setMobileMenuOpen(false)
                  handleLinkClick(e, link.href)
                }}
                className="px-4 py-2.5 rounded-lg text-base font-medium text-[#B6C0D4] hover:text-white hover:bg-violet-600/10 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="pt-3 border-t border-violet-500/15 flex flex-col gap-2.5">
            <Button
              href="/login"
              variant="secondary"
              size="md"
              className="w-full"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  setMobileMenuOpen(false)
                  onNavigate('/login')
                }
              }}
            >
              Sign In
            </Button>
            <Button
              href="/register"
              variant="primary"
              size="md"
              className="w-full"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  setMobileMenuOpen(false)
                  onNavigate('/register')
                }
              }}
            >
              Get Started
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
