import { useState, useEffect } from 'react'
import { AppProvider } from './context/AppContext'
import { useApp } from './context/useApp'
import TopNav from './components/TopNav'
import Sidebar from './components/Sidebar'
import HeroBanner from './components/HeroBanner'
import Footer from './components/Footer'
import Dashboard from './pages/Dashboard'
import UserList from './pages/UserList'
import RequestModules from './pages/RequestModules'
import ProjectList from './pages/ProjectList'

function PageContent() {
  const { page } = useApp()
  switch (page) {
    case 'users':    return <UserList />
    case 'modules':  return <RequestModules />
    case 'projects': return <ProjectList />
    default:         return <Dashboard />
  }
}

const AppShell = () => {
  // Desktop: starts expanded (true). Mobile: starts hidden (false).
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1024)
  const { page } = useApp()

  // Close mobile overlay on page change
  useEffect(() => {
    if (window.innerWidth < 1024) setSidebarOpen(false)
  }, [page])

  return (
    <div className="min-h-screen w-full bg-ivory text-ink">
      <TopNav onToggleSidebar={() => setSidebarOpen((v) => !v)} />

      <div className="flex min-h-[calc(100vh-4rem)] w-full items-stretch">
        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          {page === 'dashboard' && <HeroBanner />}
          <main id="main-content" className="flex-1" tabIndex={-1}>
            <PageContent />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  )
}

const App = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
)

export default App
