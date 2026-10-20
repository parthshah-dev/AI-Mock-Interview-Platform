import { useEffect, useState, useCallback, useMemo } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import StatCard from '../components/dashboard/StatCard'
import QuickActionCard from '../components/dashboard/QuickActionCard'
import MockUsageIndicator from '../components/dashboard/MockUsageIndicator'
import RecentActivity from '../components/dashboard/RecentActivity'
import ProgressChart from '../components/dashboard/ProgressChart'
import { fetchDashboardData } from '../services/dashboardService'
import { isAuthenticated, clearAuthTokens, getValidAccessToken } from '../services/authService'

export default function DashboardPage({ onNavigate }) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({
    user: null,
    analytics: null,
    practiceHistory: [],
    resumes: [],
    usage: null,
  })
  const [error, setError] = useState(null)

  const loadDashboard = useCallback(async () => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) {
        onNavigate('/login')
      } else {
        window.history.pushState({}, '', '/login')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
      return
    }

    setLoading(true)
    setError(null)
    try {
      const result = await fetchDashboardData()
      setData(result)
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) {
          onNavigate('/login')
        } else {
          window.history.pushState({}, '', '/login')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
        return
      }
      setError('Unable to load dashboard data. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [onNavigate])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const recentActivities = useMemo(() => {
    const list = []

    const formatInterviewScore = (score) => {
      if (score === null || score === undefined || isNaN(score)) return null
      const num = Number(score)
      const score10 = num / 10
      return `${score10.toFixed(1)}/10`
    }

    const formatPracticeScore = (score) => {
      if (score === null || score === undefined || isNaN(score)) return null
      const num = Number(score)
      return `${Math.round(num)}%`
    }

    const formatResumeScore = (score) => {
      if (score === null || score === undefined || isNaN(score)) return null
      const num = Number(score)
      return `${Math.round(num)}/100`
    }

    if (Array.isArray(data.analytics?.interviewHistory)) {
      data.analytics.interviewHistory.forEach((item) => {
        const isDefense = item.interviewType === 'PROJECT_DEFENSE'
        list.push({
          id: `interview-${item.interviewId}`,
          type: isDefense ? 'defense' : 'interview',
          title: isDefense
            ? (item.projectName ? `Project Defense · ${item.projectName}` : 'Project Defense Session')
            : (item.role ? `${item.role} Mock Interview` : 'Mock Interview Session'),
          status: item.status || 'Completed',
          score: item.overallScore !== null && item.overallScore !== undefined ? formatInterviewScore(item.overallScore) : null,
          date: item.date,
        })
      })
    }

    if (Array.isArray(data.practiceHistory)) {
      data.practiceHistory.forEach((item) => {
        list.push({
          id: `practice-${item.id}`,
          type: 'practice',
          title: item.topic ? `Practice · ${item.topic}` : 'Targeted Practice Session',
          status: item.status || 'Completed',
          score: item.overallScore !== null && item.overallScore !== undefined ? formatPracticeScore(item.overallScore) : null,
          date: item.createdAt || item.completedAt,
        })
      })
    }

    if (Array.isArray(data.resumes)) {
      data.resumes.forEach((item) => {
        list.push({
          id: `resume-${item.id}`,
          type: 'resume',
          title: 'Resume Analysis',
          status: 'Completed',
          score: item.overallScore !== null && item.overallScore !== undefined ? formatResumeScore(item.overallScore) : null,
          date: item.createdAt,
        })
      })
    }

    list.sort((a, b) => {
      const timeA = a.date ? new Date(a.date).getTime() : 0
      const timeB = b.date ? new Date(b.date).getTime() : 0
      return timeB - timeA
    })

    return list.slice(0, 5)
  }, [data.analytics, data.practiceHistory, data.resumes])

  const isBrandNewUser = useMemo(() => {
    if (loading) return false
    const mocks = data.analytics?.summary?.completedInterviews ?? 0
    const resumesCount = data.resumes?.length ?? 0
    const practiceCount = data.practiceHistory?.length ?? 0
    return mocks === 0 && resumesCount === 0 && practiceCount === 0
  }, [loading, data.analytics, data.resumes, data.practiceHistory])

  const mocksCompleted = data.analytics?.summary?.completedInterviews ?? (loading ? null : 0)
  const averageScore = data.analytics?.summary?.averageScore != null
    ? `${(Number(data.analytics.summary.averageScore) / 10).toFixed(1)}/10`
    : (data.analytics?.summary?.completedInterviews ? '—' : (loading ? null : '0.0/10'))
  const practiceSessionsCount = data.practiceHistory?.length ?? (loading ? null : 0)
  const resumesCount = data.resumes?.length ?? (loading ? null : 0)

  return (
    <AuthenticatedLayout
      currentPath="/dashboard"
      onNavigate={onNavigate}
      user={data.user}
    >
      <div className="space-y-6 sm:space-y-8">
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between text-xs sm:text-sm text-rose-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadDashboard}
              className="font-bold underline ml-3 cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <MockUsageIndicator
          usage={data.usage}
          isLoading={loading}
          onNavigate={onNavigate}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Mocks Completed"
            value={mocksCompleted}
            isLoading={loading}
            colorScheme="orange"
            icon={
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            }
          />
          <StatCard
            title="Average Score"
            value={averageScore}
            isLoading={loading}
            colorScheme="emerald"
            icon={
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
            }
          />
          <StatCard
            title="Practice Sessions"
            value={practiceSessionsCount}
            isLoading={loading}
            colorScheme="blue"
            icon={
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polygon points="10 8 16 12 10 16 10 8" />
              </svg>
            }
          />
          <StatCard
            title="Resumes Analyzed"
            value={resumesCount}
            isLoading={loading}
            colorScheme="purple"
            icon={
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            }
          />
        </div>

        {isBrandNewUser && (
          <div className="bg-gradient-to-r from-violet-600/10 via-indigo-600/5 to-transparent border border-violet-200/80 rounded-2xl p-6 sm:p-7 relative overflow-hidden">
            <div className="max-w-2xl relative z-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-violet-600 text-white mb-3 shadow-xs">
                Welcome to PrepBuddy
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-2">
                Your interview journey starts here
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                Take your first adaptive AI mock interview, get instant feedback and scoring, or upload your resume to generate role-specific questions tailored to your skills.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('/interviews/new')}
                  className="px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 cursor-pointer"
                >
                  Start Your First Mock &rarr;
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('/resumes')}
                  className="px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-violet-700 bg-white hover:bg-violet-50 border border-violet-200 cursor-pointer shadow-xs"
                >
                  Upload Resume
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <QuickActionCard
            title="Start a Mock Interview"
            description="Practice with AI-powered realistic interviews tailored to your target job profile."
            buttonText="Start Interview"
            buttonVariant="primary"
            imageSrc="/Interactive AI Dashboard Illustration.png"
            imageAlt="Candidate Mock Interview"
            iconBg="bg-orange-50 text-orange-500"
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            }
            onClick={() => onNavigate && onNavigate('/interviews/new')}
          />

          <QuickActionCard
            title="Project Defense"
            description="Prepare for your project presentations, architecture explanations, and technical design defense."
            buttonText="Start Project Defense"
            buttonVariant="secondary"
            imageSrc="/Interactive SaaS Analytics Dashboard.png"
            imageAlt="Project Defense Presentation"
            iconBg="bg-purple-50 text-purple-500"
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
            }
            onClick={() => onNavigate && onNavigate('/project-defense')}
          />
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Quick Shortcuts
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/resumes')}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-violet-50/70 border border-slate-100 hover:border-violet-200 transition-all cursor-pointer group text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-violet-700">
                  Analyze Resume
                </span>
              </div>
              <span className="text-slate-400 group-hover:text-violet-600 group-hover:translate-x-0.5 transition-transform text-sm">&rarr;</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/jobs')}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-violet-50/70 border border-slate-100 hover:border-violet-200 transition-all cursor-pointer group text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-violet-700">
                  Analyze Job Description
                </span>
              </div>
              <span className="text-slate-400 group-hover:text-violet-600 group-hover:translate-x-0.5 transition-transform text-sm">&rarr;</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/practice')}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-violet-50/70 border border-slate-100 hover:border-violet-200 transition-all cursor-pointer group text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="10 8 16 12 10 16 10 8" />
                  </svg>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-violet-700">
                  Practice Weak Topics
                </span>
              </div>
              <span className="text-slate-400 group-hover:text-violet-600 group-hover:translate-x-0.5 transition-transform text-sm">&rarr;</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentActivity
            activities={recentActivities}
            isLoading={loading}
            onNavigate={onNavigate}
          />

          <ProgressChart
            performanceTrend={data.analytics?.performanceTrend}
            isLoading={loading}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </AuthenticatedLayout>
  )
}
