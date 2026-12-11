import { NavLink } from 'react-router-dom'
import {
  UserCircle2,
  LayoutDashboard,
  Users,
  Boxes,
  FolderKanban,
  X,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { t } from '../data/i18n'

const NAV_CONFIG = [
  { key: 'dashboard', i18nKey: 'dashboard',         icon: LayoutDashboard, to: '/'         },
  { key: 'users',     i18nKey: 'userManagement',    icon: Users,           to: '/users'    },
  { key: 'modules',   i18nKey: 'moduleManagement',  icon: Boxes,           to: '/modules'  },
  { key: 'projects',  i18nKey: 'projectManagement', icon: FolderKanban,    to: '/projects' },
]

export default function Sidebar({ open = true, onClose }) {
  const { lang } = useApp()

  return (
    <aside
      className={`
        fixed top-16 left-0 z-30 h-[calc(100vh-4rem)] shrink-0 overflow-hidden text-cream
        transition-all duration-200 ease-in-out
        lg:static lg:top-auto lg:z-auto lg:h-auto lg:translate-x-0
        ${open
          ? 'w-64 translate-x-0 lg:w-64'
          : 'w-64 -translate-x-full lg:w-0'}
      `}
      style={{
        background: 'linear-gradient(180deg, var(--color-brown) 0%, var(--color-brown-soft) 100%)',
      }}
    >
      <div className="flex h-full w-64 flex-col">

        <div className="flex shrink-0 items-center gap-3 border-b border-cream/10 px-5 py-5">
          <UserCircle2 size={28} strokeWidth={1.5} className="shrink-0 text-cream-dim" />
          <span className="text-sm font-medium text-cream">Hi, Senior Officer</span>
          <button
            onClick={onClose}
            className="ml-auto rounded p-1 text-cream/50 transition-colors hover:bg-cream/10 hover:text-cream lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3">
          <ul className="space-y-0.5 px-2">
            {NAV_CONFIG.map(({ key, i18nKey, icon: Icon, to }) => (
              <li key={key}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `relative flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? 'bg-cream/10 font-semibold text-cream'
                        : 'text-cream-dim hover:bg-cream/5 hover:text-cream'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brass-light" />
                      )}
                      <Icon size={18} strokeWidth={isActive ? 2 : 1.8} className="shrink-0" />
                      <span className="flex-1">{t(lang, i18nKey)}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  )
}
