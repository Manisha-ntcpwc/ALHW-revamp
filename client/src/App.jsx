import TopNav from './components/TopNav'
import PageHeader from './components/PageHeader'
import Dashboard from './pages/Dashboard'

const App = () => {
  return (
    <div className="min-h-screen w-full bg-ivory text-ink">
      <TopNav />
      <PageHeader />
      <main>
        <Dashboard />
      </main>
      <footer className="w-full bg-ivory">
        <div className="flex w-full flex-wrap items-baseline justify-between gap-y-2 border-t border-ink/10 px-6 py-8 text-xs text-ink-dim md:px-10 lg:px-20 xl:px-32">
          <span>Ministry of Ports, Shipping &amp; Waterways, Government of India</span>
          <span className="tnum">&copy; 2026 ALHW</span>
        </div>
      </footer>
    </div>
  )
}

export default App
