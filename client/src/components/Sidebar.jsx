import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { UserCircle2, X, ChevronDown } from 'lucide-react'
import { useApp } from '../context/useApp'
import { useAuthStore } from '../stores/useAuthStore'
import { navForRole } from '../config/navigation'
import { t } from '../data/i18n'


const TEXT_LABELS = ['A', 'A+', 'A++']

const linkCls = (isActive, nested = false) =>
  `relative flex w-full items-center gap-3 rounded-md text-left text-sm transition-colors ${
    nested ? 'py-2 pl-11 pr-3' : 'px-3 py-2.5'
  } ${isActive ? 'bg-cream/10 font-semibold text-cream' : 'text-cream-dim hover:bg-cream/5 hover:text-cream'}`

const isUnder = (pathname, to) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`))

// Sub-items worth listing: a lone child that only repeats its parent's page adds nothing
const subItems = (item) => (item.children?.length > 1 ? item.children : [])

// The app's only navigation menu. On large screens it sits beside the page and
// the top bar's menu button collapses it; on small screens it is a drawer.
export default function Sidebar({ open = true, onClose }) {
  const { lang, textSize, setTextSize, setLang } = useApp()
  const user = useAuthStore((s) => s.user)
  const { pathname } = useLocation()
  const navItems = navForRole(user?.role)
  // Groups the user opened or closed by hand; otherwise a group is open while you are in it
  const [toggled, setToggled] = useState({})

  const isExpanded = (item) => toggled[item.key] ?? isUnder(pathname, item.to)

  return (
    <aside
      className={`
        fixed top-16 left-0 z-30 h-[calc(100vh-4rem)] shrink-0 overflow-hidden text-cream
        transition-all duration-200 ease-in-out
        lg:static lg:top-auto lg:z-auto lg:h-auto lg:translate-x-0
        ${open ? 'w-64 translate-x-0 lg:w-64' : 'w-64 -translate-x-full lg:w-0'}
      `}
      style={{ background: 'linear-gradient(180deg, var(--color-brown) 0%, var(--color-brown-soft) 100%)' }}
      inert={!open}
    >
      <div className="flex h-full w-64 flex-col">
        <div className="flex shrink-0 items-center gap-3 border-b border-cream/10 px-5 py-5">
          <UserCircle2 size={28} strokeWidth={1.5} className="shrink-0 text-cream-dim" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium text-cream">Hi, {user?.userName}</p>
            <p className="truncate text-[11px] text-cream-dim">{user?.role}</p>
          </div>
          <button
            onClick={onClose}
            className="ml-auto rounded p-1 text-cream/50 transition-colors hover:bg-cream/10 hover:text-cream lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto py-3">
          <ul className="space-y-0.5 px-2">
            {navItems.map((item) => {
              const { key, i18nKey, icon: Icon, to } = item
              const children = subItems(item)
              const expanded = children.length > 0 && isExpanded(item)
              const groupActive = isUnder(pathname, to)

              return (
                <li key={key}>
                  <div className="relative flex items-center">
                    <NavLink
                      to={to}
                      end={to === '/' || children.length > 0}
                      className={() => `${linkCls(groupActive)} ${children.length ? 'pr-10' : ''}`}
                    >
                      {groupActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brass-light" />
                      )}
                      <Icon size={18} strokeWidth={groupActive ? 2 : 1.8} className="shrink-0" />
                      <span className="flex-1">{t(lang, i18nKey)}</span>
                    </NavLink>
                    {children.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setToggled((s) => ({ ...s, [key]: !expanded }))}
                        aria-expanded={expanded}
                        aria-label={`${expanded ? 'Collapse' : 'Expand'} ${t(lang, i18nKey)}`}
                        className="absolute right-1.5 rounded p-1.5 text-cream-dim transition-colors hover:bg-cream/10 hover:text-cream"
                      >
                        <ChevronDown size={14} strokeWidth={1.8} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>

                  {expanded && (
                    <ul className="mt-0.5 space-y-0.5">
                      {children.map(({ key: childKey, i18nKey: childLabel, icon: ChildIcon, to: childTo }) => (
                        <li key={childKey}>
                          <NavLink to={childTo} end className={({ isActive }) => linkCls(isActive, true)}>
                            <ChildIcon size={15} strokeWidth={1.8} className="shrink-0" />
                            <span className="flex-1">{t(lang, childLabel)}</span>
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Text size and language: the top bar has no room for them on small screens */}
        <div className="flex shrink-0 items-center gap-2 border-t border-cream/10 px-5 py-3 md:hidden">
          <span className="text-xs text-cream-dim/70">Text:</span>
          {TEXT_LABELS.map((label, i) => (
            <button
              key={label}
              onClick={() => setTextSize(i)}
              aria-pressed={textSize === i}
              aria-label={`Text size ${label}`}
              style={{ fontSize: `${10 + i * 2}px` }}
              className={`rounded px-1.5 py-0.5 font-semibold leading-none ${textSize === i ? 'bg-cream/15 text-cream' : 'text-cream-dim'}`}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            aria-label={t(lang, 'language')}
            className="ml-auto rounded px-1.5 py-0.5 text-xs font-semibold text-cream-dim hover:text-cream"
          >
            {lang === 'en' ? 'हिं' : 'EN'}
          </button>
        </div>
      </div>
    </aside>
  )
}
