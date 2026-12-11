import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Menu, X,
  UserCircle2, ChevronDown, LogOut,
  LayoutDashboard, Users, Boxes, FolderKanban,
  ListChecks, FilePlus2, ClipboardList,
  Sun, Moon, Volume2, VolumeX,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { t } from '../data/i18n'

const NAV_CONFIG = [
  { key: 'dashboard', i18nKey: 'dashboard',        icon: LayoutDashboard, to: '/' },
  {
    key: 'users', i18nKey: 'userManagement', icon: Users, to: '/users',
    children: [{ key: 'user-list', i18nKey: 'userList', icon: ListChecks, to: '/users' }],
  },
  {
    key: 'modules', i18nKey: 'moduleManagement', icon: Boxes, to: '/modules',
    children: [{ key: 'request-modules', i18nKey: 'requestModules', icon: FilePlus2, to: '/modules' }],
  },
  {
    key: 'projects', i18nKey: 'projectManagement', icon: FolderKanban, to: '/projects',
    children: [{ key: 'project-list', i18nKey: 'projectList', icon: ClipboardList, to: '/projects' }],
  },
]

const TEXT_LABELS = ['A', 'A+', 'A++']

export default function TopNav({ onToggleSidebar }) {
  const { lang, setLang, theme, setTheme, textSize, setTextSize, speaking, toggleTTS, currentUser, logout } = useApp()
  const [openKey,       setOpenKey]       = useState(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [userMenuOpen,  setUserMenuOpen]  = useState(false)
  const userMenuRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handler = (e) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const goTo = (to) => { navigate(to); setOpenKey(null); setMobileNavOpen(false) }
  const isActive = (to) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)

  return (
    <header
      className="relative z-40 w-full"
      style={{ background: 'linear-gradient(180deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
    >
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:left-4 focus:top-4 focus:rounded focus:bg-brass-light focus:px-3 focus:py-1 focus:text-sm focus:font-semibold focus:text-brown-deep focus:outline-none"
      >
        {t(lang, 'skipToMain')}
      </a>

      {/* ── Main bar ── */}
      <div className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-2 px-3 py-2.5 sm:gap-x-4 sm:px-4 md:px-6 lg:px-8 lg:py-3">

        {/* Left: hamburger + logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleSidebar}
            aria-label="Toggle navigation"
            className="shrink-0 rounded-sm p-1.5 text-cream-dim transition-colors hover:bg-cream/10 hover:text-cream"
          >
            <Menu size={20} strokeWidth={1.8} />
          </button>

          <a href="/" className="flex items-center gap-2 sm:gap-3" aria-label="ALHW">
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
                <span className="hidden sm:inline">Ministry of Ports, Shipping &amp; Waterways</span>
                <span className="sm:hidden">MoPSW · ALHW</span>
              </div>
              <div className="hidden text-[10px] text-cream-dim sm:block">
                {lang === 'hi' ? 'अंडमान लक्षद्वीप हार्बर वर्क्स' : 'Andaman Lakshadweep Harbour Works'}
              </div>
            </div>
          </a>
        </div>

        {/* Center: desktop nav */}
        <nav className="hidden justify-self-center lg:block">
          <ul className="flex flex-wrap items-stretch">
            {NAV_CONFIG.map(({ key, i18nKey, icon: Icon, children, to }) => {
              const label       = t(lang, i18nKey)
              const active      = isActive(to)
              const hasChildren = Boolean(children?.length)
              const isOpen      = openKey === key

              return (
                <li
                  key={key}
                  className="relative"
                  onMouseEnter={() => hasChildren && setOpenKey(key)}
                  onMouseLeave={() => hasChildren && setOpenKey(null)}
                >
                  <button
                    onClick={() => { goTo(to); if (hasChildren) setOpenKey((k) => k === key ? null : key) }}
                    aria-expanded={hasChildren ? isOpen : undefined}
                    className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? 'border-brass-light font-semibold text-cream'
                        : 'border-transparent text-cream-dim hover:border-cream/30 hover:text-cream'
                    }`}
                  >
                    <Icon size={14} strokeWidth={1.8} className="shrink-0" />
                    {label}
                    {hasChildren && (
                      <ChevronDown size={12} strokeWidth={1.8} className={`shrink-0 opacity-60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {hasChildren && isOpen && (
                    <ul
                      className="absolute left-0 top-full z-10 min-w-[11rem] rounded-b-sm py-1.5 shadow-lg"
                      style={{ background: 'var(--color-brown-deep)' }}
                    >
                      {children.map((child) => {
                        const ChildIcon = child.icon
                        return (
                          <li key={child.key}>
                            <button
                              onClick={() => goTo(child.to)}
                              className={`flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm transition-colors ${
                                isActive(child.to) ? 'font-medium text-cream' : 'text-cream-dim hover:bg-cream/5 hover:text-cream'
                              }`}
                            >
                              <ChildIcon size={14} strokeWidth={1.8} className="shrink-0" />
                              {t(lang, child.i18nKey)}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Right: controls */}
        <div className="flex items-center justify-self-end gap-0.5 text-cream-dim sm:gap-1">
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
                {currentUser?.loginId ?? 'Officer'}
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
                  <p className="text-xs font-semibold text-cream">{currentUser?.loginId ?? 'Officer'}</p>
                  <p className="text-[10px] text-cream/50">Senior Officer</p>
                </div>
                <button
                  onClick={() => { setUserMenuOpen(false); logout() }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-cream/70 transition-colors hover:bg-cream/8 hover:text-cream"
                >
                  <LogOut size={14} strokeWidth={1.8} />
                  Sign Out
                </button>
              </div>
            )}
          </div>

          {/* Mobile nav toggle */}
          <button
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Open menu"
            className="ml-1 rounded p-1.5 text-cream-dim transition-colors hover:bg-cream/10 hover:text-cream lg:hidden"
          >
            {mobileNavOpen ? <X size={18} strokeWidth={1.8} /> : <ChevronDown size={16} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      {/* ── Mobile nav drawer ── */}
      {mobileNavOpen && (
        <nav
          className="border-t border-cream/10 px-3 pb-3 pt-1 lg:hidden"
          style={{ background: 'var(--color-brown-deep)' }}
        >
          <ul>
            {NAV_CONFIG.map(({ key, i18nKey, icon: Icon, to }) => (
              <li key={key}>
                <button
                  onClick={() => goTo(to)}
                  className={`flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm transition-colors ${
                    isActive(to)
                      ? 'bg-cream/10 font-semibold text-cream'
                      : 'text-cream-dim hover:bg-cream/5 hover:text-cream'
                  }`}
                >
                  <Icon size={15} strokeWidth={1.8} className="shrink-0" />
                  {t(lang, i18nKey)}
                </button>
              </li>
            ))}
            {/* Accessibility row in mobile menu */}
            <li className="mt-2 flex items-center gap-3 border-t border-cream/10 px-3 pt-3">
              <span className="text-xs text-cream-dim/60">Text:</span>
              {TEXT_LABELS.map((label, i) => (
                <button
                  key={label}
                  onClick={() => setTextSize(i)}
                  style={{ fontSize: `${10 + i * 2}px` }}
                  className={`rounded px-1.5 py-0.5 font-semibold leading-none ${textSize === i ? 'bg-cream/15 text-cream' : 'text-cream-dim'}`}
                >
                  {label}
                </button>
              ))}
              <span className="ml-auto text-xs text-cream-dim/60">Lang:</span>
              <button
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className="rounded px-1.5 py-0.5 text-xs font-semibold text-cream-dim"
              >
                {lang === 'en' ? 'हिं' : 'EN'}
              </button>
            </li>
          </ul>
        </nav>
      )}

      {/* Bottom accent line */}
      <div
        className="absolute inset-x-0 bottom-0 h-[2px]"
        style={{ background: 'linear-gradient(90deg, transparent 0%, var(--color-brass-light) 50%, transparent 100%)' }}
      />
    </header>
  )
}
