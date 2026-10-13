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
import VerifyEmailHandoff from './pages/VerifyEmailHandoff'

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
    return <VerifyEmailHandoff onNavigate={navigate} email={routeState?.email} />
  }

  if (currentPath === '/login') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F8F9FF] via-[#F4F3FF] to-[#FAF8FF] flex flex-col justify-center items-center px-4 py-12 font-sans">
        <div className="w-full max-w-[440px] bg-white rounded-3xl border border-[#EDE9FE] shadow-2xl shadow-violet-500/5 p-8 text-center">
          <div className="inline-flex items-center justify-center px-4 py-2 rounded-2xl bg-[#0B1025] border border-violet-500/20 shadow-sm mb-6">
            <img src="/logo.png" alt="PrepBuddy" className="h-7 w-auto object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-[#111827] mb-2">Welcome Back</h1>
          <p className="text-sm text-[#64748B] mb-6">Sign in to continue your interview preparation</p>
          <div className="p-4 rounded-xl bg-violet-50 text-xs text-[#6545FF] font-medium mb-6">
            Login page module is scheduled for implementation next.
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/register')}
              className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] shadow-md shadow-violet-500/20 cursor-pointer"
            >
              Go to Register
            </button>
            <button
              onClick={() => navigate('/')}
              className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    )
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
