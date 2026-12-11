import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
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
import LoginPage from './pages/LoginPage'

function ProtectedRoute({ children }) {
  const { isLoggedIn } = useApp()
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1024)
  const { isLoggedIn, login } = useApp()
  const location = useLocation()

  useEffect(() => {
    if (window.innerWidth < 1024) setSidebarOpen(false)
  }, [location.pathname])

  if (!isLoggedIn) return null

  return (
    <div className="min-h-screen w-full bg-ivory text-ink">
      <TopNav onToggleSidebar={() => setSidebarOpen((v) => !v)} />

      <div className="flex min-h-[calc(100vh-4rem)] w-full items-stretch">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          {location.pathname === '/' && <HeroBanner />}
          <main id="main-content" className="flex-1" tabIndex={-1}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/users" element={<UserList />} />
              <Route path="/modules" element={<RequestModules />} />
              <Route path="/projects" element={<ProjectList />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  )
}

function AppRoutes() {
  const { isLoggedIn, login } = useApp()
  return (
    <Routes>
      <Route
        path="/login"
        element={isLoggedIn ? <Navigate to="/" replace /> : <LoginPage onLogin={login} />}
      />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

const App = () => (
  <AppProvider>
    <AppRoutes />
  </AppProvider>
)

export default App
