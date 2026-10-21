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
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import DashboardPage from './pages/DashboardPage'
import ResumesPage from './pages/ResumesPage'
import ResumeDetailsPage from './pages/ResumeDetailsPage'
import JobDescriptionPage from './pages/JobDescriptionPage'
import JobDescriptionDetailPage from './pages/JobDescriptionDetailPage'
import ResumeMatchPage from './pages/ResumeMatchPage'
import MatchReportPage from './pages/MatchReportPage'
import InterviewSetupPage from './pages/InterviewSetupPage'
import LiveInterviewPage from './pages/LiveInterviewPage'
import InterviewReportPage from './pages/InterviewReportPage'
import PracticeDashboardPage from './pages/PracticeDashboardPage'
import PracticeSessionPage from './pages/PracticeSessionPage'
import ProjectDefensePage from './pages/ProjectDefensePage'
import AnalyticsPage from './pages/AnalyticsPage'
import ProfilePage from './pages/ProfilePage'
import AiProviderSettingsPage from './pages/AiProviderSettingsPage'
import PlaceholderModulePage from './components/layout/PlaceholderModulePage'

const AUTHENTICATED_MODULES = {}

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

  if (currentPath === '/forgot-password') {
    return <ForgotPasswordPage onNavigate={navigate} initialEmail={routeState?.email} />
  }

  if (currentPath === '/dashboard') {
    return <DashboardPage onNavigate={navigate} />
  }

  if (currentPath === '/resumes') {
    return <ResumesPage onNavigate={navigate} />
  }

  const resumeMatch = currentPath.match(/^\/resumes\/([^/]+)$/)
  if (resumeMatch) {
    const resumeId = resumeMatch[1]
    return <ResumeDetailsPage resumeId={resumeId} onNavigate={navigate} />
  }

  if (currentPath === '/jobs') {
    return <JobDescriptionPage onNavigate={navigate} />
  }

  const jobMatch = currentPath.match(/^\/jobs\/([^/]+)$/)
  if (jobMatch) {
    const jobId = jobMatch[1]
    return <JobDescriptionDetailPage jobId={jobId} onNavigate={navigate} />
  }

  if (currentPath === '/resume-match') {
    return <ResumeMatchPage onNavigate={navigate} />
  }

  const matchReportMatch = currentPath.match(/^\/matches\/([^/]+)$/)
  if (matchReportMatch) {
    const matchId = matchReportMatch[1]
    return <MatchReportPage matchId={matchId} onNavigate={navigate} />
  }

  if (currentPath === '/interviews/new') {
    return <InterviewSetupPage onNavigate={navigate} />
  }

  const interviewReportMatch = currentPath.match(/^\/interviews\/([^/]+)\/report$/)
  if (interviewReportMatch) {
    const interviewId = interviewReportMatch[1]
    return <InterviewReportPage interviewId={interviewId} onNavigate={navigate} />
  }

  const interviewMatch = currentPath.match(/^\/interviews\/([^/]+)$/)
  if (interviewMatch && interviewMatch[1] !== 'new') {
    const interviewId = interviewMatch[1]
    return (
      <LiveInterviewPage
        interviewId={interviewId}
        initialSession={routeState?.session}
        onNavigate={navigate}
      />
    )
  }

  if (currentPath === '/practice') {
    return <PracticeDashboardPage onNavigate={navigate} />
  }

  const practiceMatch = currentPath.match(/^\/practice\/([^/]+)$/)
  if (practiceMatch) {
    const practiceId = practiceMatch[1]
    return <PracticeSessionPage practiceId={practiceId} onNavigate={navigate} />
  }

  if (currentPath === '/project-defense') {
    return <ProjectDefensePage onNavigate={navigate} />
  }

  if (currentPath === '/analytics') {
    return <AnalyticsPage onNavigate={navigate} />
  }

  if (currentPath === '/settings/profile') {
    return <ProfilePage onNavigate={navigate} />
  }

  if (currentPath === '/settings/ai-provider') {
    return <AiProviderSettingsPage onNavigate={navigate} />
  }

  if (AUTHENTICATED_MODULES[currentPath]) {
    const moduleInfo = AUTHENTICATED_MODULES[currentPath]
    return (
      <PlaceholderModulePage
        currentPath={currentPath}
        title={moduleInfo.title}
        subtitle={moduleInfo.subtitle}
        onNavigate={navigate}
      />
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
