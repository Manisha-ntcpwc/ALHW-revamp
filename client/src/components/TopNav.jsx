import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  UserCircle2, ChevronDown, LogOut, UserCog,
  Sun, Moon, Volume2, VolumeX, Maximize, Minimize,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import useFullscreen from '../hooks/useFullscreen'
import { useAuthStore } from '../stores/useAuthStore'
import { logout } from '../api/auth'
import { t } from '../data/i18n'
import { PORTAL_NAME, PORTAL_SHORT_NAME } from '../config/portal'

const TEXT_LABELS = ['A', 'A+', 'A++']

export default function TopNav({ onToggleSidebar }) {
  const { lang, setLang, theme, setTheme, textSize, setTextSize, speaking, toggleTTS } = useApp()
  const { supported: canFullscreen, fullscreen, toggle: toggleFullscreen } = useFullscreen()
  const fullscreenLabel = t(lang, fullscreen ? 'exitFullscreen' : 'fullscreen')
  const currentUser = useAuthStore((s) => s.user)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])


  return (
    <header
      className="relative z-40 w-full"
      style={{ background: 'linear-gradient(180deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
    >
      {/* Navigation lives in the sidebar; this bar holds the brand, display settings and the user menu */}
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:left-4 focus:top-4 focus:rounded focus:bg-brass-light focus:px-3 focus:py-1 focus:text-sm focus:font-semibold focus:text-brown-deep focus:outline-none"
      >
        {t(lang, 'skipToMain')}
      </a>

      {/* ── Main bar ── */}
      <div className="flex w-full justify-between items-center gap-x-2 px-3 py-2.5 sm:gap-x-4 sm:px-4 md:px-6 lg:px-8 lg:py-3">

        {/* Left: hamburger + logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleSidebar}
            aria-label="Toggle menu"
            className="shrink-0 rounded-sm p-1.5 text-cream-dim transition-colors hover:bg-cream/10 hover:text-cream"
          >
            <Menu size={20} strokeWidth={1.8} />
          </button>

          <a href="/" className="flex items-center gap-2 sm:gap-3" aria-label={PORTAL_NAME}>
            <img
              src="/ALHW-seal.png"
              alt=""
              aria-hidden="true"
              className="h-9 w-9 shrink-0 rounded-full bg-cream p-0.5 ring-1 ring-brass-light/30 sm:h-11 sm:w-11 lg:h-12 lg:w-12"
            />
            <div className="leading-[1.2] text-cream">
              <div className="hidden text-[10px] font-medium text-cream-dim sm:block">
                {lang === 'hi' ? 'भारत सरकार' : 'Government of India'}
              </div>
              <div className="text-[11px] font-semibold tracking-tight sm:text-[13px]">
                <span className="hidden sm:inline">{PORTAL_NAME}</span>
                <span className="sm:hidden">{PORTAL_SHORT_NAME}</span>
              </div>
              <div className="hidden text-[10px] text-cream-dim sm:block">
                {lang === 'hi'
                  ? 'अंडमान लक्षद्वीप हार्बर वर्क्स · पत्तन, पोत परिवहन और जलमार्ग मंत्रालय'
                  : 'Andaman Lakshadweep Harbour Works · Ministry of Ports, Shipping & Waterways'}
              </div>
            </div>
          </a>
        </div>

        {/* Right: controls */}
        <div className="flex items-center gap-0.5 text-cream-dim sm:gap-1">
          {/* Text size — hidden on mobile */}
          <div className="hidden items-center md:flex">
            {TEXT_LABELS.map((label, i) => (
              <button
                key={label}
                onClick={() => setTextSize(i)}
                aria-pressed={textSize === i}
                aria-label={`Text size ${label}`}
                style={{ fontSize: `${10 + i * 2}px` }}
                className={`rounded px-1 py-1 font-semibold leading-none transition-colors ${
                  textSize === i ? 'bg-cream/15 text-cream' : 'hover:bg-cream/8 hover:text-cream'
                }`}
              >
                {label}
              </button>
            ))}
            <span className="mx-1.5 h-4 w-px bg-cream/20" aria-hidden="true" />
          </div>

          {/* Lang — hidden on xs */}
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            aria-label={t(lang, 'language')}
            className="hidden rounded px-1.5 py-1 text-xs font-semibold transition-colors hover:bg-cream/8 hover:text-cream sm:block"
          >
            {lang === 'en' ? 'हिं' : 'EN'}
          </button>

          <span className="mx-1 hidden h-4 w-px bg-cream/20 sm:block" aria-hidden="true" />

          {/* Theme */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label={theme === 'light' ? t(lang, 'darkMode') : t(lang, 'lightMode')}
            className="rounded p-1.5 transition-colors hover:bg-cream/8 hover:text-cream"
          >
            {theme === 'light' ? <Moon size={15} strokeWidth={1.8} /> : <Sun size={15} strokeWidth={1.8} />}
          </button>

          {/* TTS */}
          <button
            onClick={toggleTTS}
            aria-pressed={speaking}
            aria-label={speaking ? t(lang, 'stopSpeak') : t(lang, 'speak')}
            className={`rounded p-1.5 transition-colors ${speaking ? 'text-brass-light' : 'hover:bg-cream/8 hover:text-cream'}`}
          >
            {speaking ? <VolumeX size={15} strokeWidth={1.8} /> : <Volume2 size={15} strokeWidth={1.8} />}
          </button>

          <span className="mx-1 h-4 w-px bg-cream/20" aria-hidden="true" />

          {/* User dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded px-1.5 py-1 transition-colors hover:bg-cream/8 hover:text-cream sm:px-2"
            >
              <UserCircle2 size={18} strokeWidth={1.6} />
              <span className="hidden text-sm font-medium text-cream md:inline">
                {currentUser?.userName}
              </span>
              <ChevronDown
                size={13} strokeWidth={1.8}
                className={`hidden transition-transform duration-150 sm:block ${userMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {userMenuOpen && (
              <div
                className="absolute right-0 top-full z-50 mt-1.5 min-w-[160px] overflow-hidden rounded-md shadow-lg"
                style={{ background: 'var(--color-brown-deep)', border: '1px solid rgba(223,240,247,0.1)' }}
              >
                <div className="border-b border-cream/10 px-4 py-2.5">
                  <p className="text-xs font-semibold text-cream">{currentUser?.userName}</p>
                  <p className="text-[10px] text-cream/50">{currentUser?.email} · {currentUser?.role}</p>
                </div>
                <button
                  onClick={() => { setUserMenuOpen(false); navigate('/profile') }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-cream/70 transition-colors hover:bg-cream/8 hover:text-cream"
                >
                  <UserCog size={14} strokeWidth={1.8} />
                  {t(lang, 'myProfile')}
                </button>
                <button
                  onClick={() => { setUserMenuOpen(false); logout() }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-cream/70 transition-colors hover:bg-cream/8 hover:text-cream"
                >
                  <LogOut size={14} strokeWidth={1.8} />
                  {t(lang, 'signOut')}
                </button>
              </div>
            )}
          </div>

          {/* Full screen: last, in the top right corner */}
          {canFullscreen && (
            <button
              onClick={toggleFullscreen}
              aria-label={fullscreenLabel}
              title={fullscreenLabel}
              className="rounded p-1.5 transition-colors hover:bg-cream/8 hover:text-cream"
            >
              {fullscreen ? <Minimize size={17} strokeWidth={1.8} /> : <Maximize size={17} strokeWidth={1.8} />}
            </button>
          )}
        </div>
      </div>

      {/* Bottom accent line */}
      <div
        className="absolute inset-x-0 bottom-0 h-[2px]"
        style={{ background: 'linear-gradient(90deg, transparent 0%, var(--color-brass-light) 50%, transparent 100%)' }}
      />
    </header>
  )
}
