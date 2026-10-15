import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import FeatureOverview from './components/FeatureOverview'
import HowItWorks from './components/HowItWorks'
import WhyPrepBuddy from './components/WhyPrepBuddy'
import FAQ from './components/FAQ'
import CTASection from './components/CTASection'
import Footer from './components/Footer'
import DemoModal from './components/DemoModal'
import RegisterPage from './pages/RegisterPage'
import VerifyEmailPage from './pages/VerifyEmailPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const [routeState, setRouteState] = useState(window.history?.state || {})
  const [demoOpen, setDemoOpen] = useState(false)

  useEffect(() => {
    const handlePopState = (e) => {
      setCurrentPath(window.location.pathname)
      setRouteState(e.state || {})
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path, state = {}) => {
    window.history.pushState(state, '', path)
    setCurrentPath(path)
    setRouteState(state)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (currentPath === '/register') {
    return <RegisterPage onNavigate={navigate} />
  }

  if (currentPath === '/verify-email') {
    return <VerifyEmailPage onNavigate={navigate} email={routeState?.email} />
  }

  if (currentPath === '/login') {
    return <LoginPage onNavigate={navigate} />
  }

  if (currentPath === '/dashboard') {
    return <DashboardPage onNavigate={navigate} />
  }

  return (
    <div className="min-h-screen bg-[#070B1D] text-[#F8FAFC] flex flex-col selection:bg-[#6545FF] selection:text-white">
      <Navbar onNavigate={navigate} />
      <main className="flex-1">
        <Hero onWatchDemo={() => setDemoOpen(true)} onNavigate={navigate} />
        <FeatureOverview />
        <HowItWorks />
        <WhyPrepBuddy />
        <FAQ />
        <CTASection onNavigate={navigate} />
      </main>
      <Footer onNavigate={navigate} />
      <DemoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} onNavigate={navigate} />
    </div>
  )
}
