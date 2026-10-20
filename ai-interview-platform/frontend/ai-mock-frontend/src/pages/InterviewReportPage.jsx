import { useState, useEffect, useCallback, useRef } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import { getInterviewReport } from '../services/interviewService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function InterviewReportPage({ interviewId, onNavigate }) {
  const [user, setUser] = useState(null)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedTurns, setExpandedTurns] = useState({ 1: true })
  const [questionFilter, setQuestionFilter] = useState('ALL')
  const pollTimerRef = useRef(null)

  const loadData = useCallback(async (isPolling = false) => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) onNavigate('/login')
      return
    }

    if (!isPolling) {
      setLoading(true)
      setError(null)
    }

    try {
      const [userData, reportData] = await Promise.all([
        user ? Promise.resolve(user) : fetchCurrentUser().catch(() => null),
        getInterviewReport(interviewId),
      ])

      if (userData && !user) setUser(userData)
      setReport(reportData)
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      if (!isPolling) {
        setError(err.message || 'Failed to load interview report.')
      }
    } finally {
      if (!isPolling) {
        setLoading(false)
      }
    }
  }, [interviewId, onNavigate, user])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    const hasPending =
      report &&
      (!report.evaluationCompleted ||
        (report.pendingEvaluations && report.pendingEvaluations > 0) ||
        (report.questions &&
          report.questions.some(
            (q) => q.status === 'PENDING' || q.status === 'PROCESSING'
          )))

    if (hasPending) {
      pollTimerRef.current = setInterval(() => {
        loadData(true)
      }, 4000)
    } else if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current)
      pollTimerRef.current = null
    }

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current)
        pollTimerRef.current = null
      }
    }
  }, [report, loadData])

  const toggleTurn = (turnNum) => {
    setExpandedTurns((prev) => ({
      ...prev,
      [turnNum]: !prev[turnNum],
    }))
  }

  const formatScore10 = (score) => {
    if (score === null || score === undefined || isNaN(score)) return null
    return Number((Number(score) / 10).toFixed(1))
  }

  const formatScoreDisplay = (score) => {
    const s = formatScore10(score)
    return s !== null ? s.toFixed(1) : '—'
  }

  const getQuestionScoreBadge = (val) => {
    if (val >= 7.0) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (val >= 4.5) return 'bg-amber-50 text-amber-700 border-amber-200'
    return 'bg-rose-50 text-rose-700 border-rose-200'
  }

  const getOverallPerformance = (score) => {
    const s = formatScore10(score)
    if (s === null) {
      return {
        label: 'Evaluating...',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
        ringColor: '#94A3B8',
      }
    }
    if (s >= 8.5) {
      return {
        label: 'Excellent Performance!',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        ringColor: '#10B981',
      }
    }
    if (s >= 7.0) {
      return {
        label: 'Strong Performance!',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        ringColor: '#10B981',
      }
    }
    if (s >= 5.5) {
      return {
        label: 'Good Performance!',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        ringColor: '#3B82F6',
      }
    }
    if (s >= 4.0) {
      return {
        label: 'Needs Improvement',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        ringColor: '#F59E0B',
      }
    }
    return {
      label: 'Unsatisfactory',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      ringColor: '#EF4444',
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    } catch {
      return dateStr
    }
  }

  const formatDuration = (seconds) => {
    if (!seconds || seconds <= 0) return '—'
    const m = Math.floor(seconds / 60)
    const s = Math.round(seconds % 60)
    if (m > 0) {
      return `${m}m ${s}s`
    }
    return `${s}s`
  }

  const formatTopicLabel = (topic) => {
    if (!topic) return ''
    let t = topic.replace(/\s*\([^)]*\)/g, '').trim()
    if (t.toLowerCase().includes(' or ')) {
      t = t.split(/\s+or\s+/i)[0].trim()
    }
    if (t.toLowerCase().includes('usernamepasswordauthenticationfilter')) {
      return 'Auth Filters'
    }
    if (t.toLowerCase().includes('distributed locks')) {
      return 'Distributed Locks'
    }
    if (t.toLowerCase().includes('token blacklisting')) {
      return 'Token Blacklist'
    }
    if (t.toLowerCase().includes('read uncommitted')) {
      return 'Isolation'
    }
    if (t.length > 14) {
      return t.slice(0, 12) + '…'
    }
    return t
  }

  const handleBack = () => {
    const targetPath = report?.interviewType === 'PROJECT_DEFENSE' ? '/project-defense' : '/dashboard'
    if (onNavigate) {
      onNavigate(targetPath)
    } else {
      window.history.pushState({}, '', targetPath)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const handleRetakeInterview = () => {
    const targetPath = report?.interviewType === 'PROJECT_DEFENSE' ? '/project-defense' : '/interviews/new'
    if (onNavigate) {
      onNavigate(targetPath)
    } else {
      window.history.pushState({}, '', targetPath)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const handlePracticeTopic = (topicName) => {
    if (!topicName) return
    if (onNavigate) {
      onNavigate('/practice', { topic: topicName, sourceInterviewId: interviewId })
    } else {
      window.history.pushState(
        { topic: topicName, sourceInterviewId: interviewId },
        '',
        '/practice'
      )
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const handleDownload = () => {
    window.print()
  }

  const overallScore10 = formatScore10(report?.overallScore)
  const performance = getOverallPerformance(report?.overallScore)

  const hasPendingEvaluations =
    report &&
    (!report.evaluationCompleted ||
      (report.pendingEvaluations && report.pendingEvaluations > 0) ||
      (report.questions &&
        report.questions.some(
          (q) => q.status === 'PENDING' || q.status === 'PROCESSING'
        )))

  const questionsList = report?.questions || []
  const filteredQuestions = questionsList.filter((q) => {
    if (questionFilter === 'COMPLETED') return q.status === 'COMPLETED'
    if (questionFilter === 'PENDING')
      return q.status === 'PENDING' || q.status === 'PROCESSING'
    return true
  })

  const categoryScores = [
    {
      key: 'technical',
      label: 'Technical Knowledge',
      score: report?.scoreBreakdown?.technicalAccuracy,
      color: 'bg-[#6366F1]',
      iconBg: 'bg-violet-50 text-violet-600',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      ),
    },
    {
      key: 'problemSolving',
      label: 'Problem Solving',
      score: report?.scoreBreakdown?.completeness,
      color: 'bg-[#3B82F6]',
      iconBg: 'bg-blue-50 text-blue-600',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a6 6 0 0 0-6 6c0 2.8 1.8 5.1 4.3 5.8.5.1.7.5.7.9V17a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-2.3c0-.4.2-.8.7-.9 2.5-.7 4.3-3 4.3-5.8a6 6 0 0 0-6-6z" />
          <line x1="9" y1="21" x2="15" y2="21" />
        </svg>
      ),
    },
    {
      key: 'systemDesign',
      label: 'System Design & Relevance',
      score: report?.scoreBreakdown?.relevance,
      color: 'bg-[#F97316]',
      iconBg: 'bg-orange-50 text-orange-600',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      ),
    },
    {
      key: 'communication',
      label: 'Communication',
      score: report?.scoreBreakdown?.communication,
      color: 'bg-[#EAB308]',
      iconBg: 'bg-amber-50 text-amber-600',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
  ]

  const topicChartColors = [
    '#6366F1',
    '#3B82F6',
    '#06B6D4',
    '#EAB308',
    '#F97316',
    '#A855F7',
    '#EC4899',
    '#10B981',
  ]

  const weakTopics = (report?.topicPerformance || [])
    .filter((t) => (formatScore10(t.score) ?? 10) < 7.5)
    .slice(0, 2)

  const practiceCards =
    weakTopics.length > 0
      ? weakTopics.map((t, idx) => ({
          title: `Practice ${t.topic}`,
          subtitle: `Targeted practice for ${t.topic} to deepen core concepts and system scalability.`,
          topic: t.topic,
          icon: idx === 0 ? (
            <svg className="w-5 h-5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            </svg>
          ),
          iconBg: idx === 0 ? 'bg-violet-50' : 'bg-blue-50',
        }))
      : [
          {
            title: `Practice System Architecture`,
            subtitle: 'Focus on scalability, high availability, and real-world distributed architectures.',
            topic: 'System Architecture',
            icon: (
              <svg className="w-5 h-5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            ),
            iconBg: 'bg-violet-50',
          },
          {
            title: `Databases & Distributed Storage`,
            subtitle: 'Enhance your knowledge of indexing, query performance, and partitioning.',
            topic: 'Database Optimization',
            icon: (
              <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
            ),
            iconBg: 'bg-blue-50',
          },
        ]

  return (
    <AuthenticatedLayout
      currentPath={report?.interviewType === 'PROJECT_DEFENSE' ? '/project-defense' : '/interviews/new'}
      onNavigate={onNavigate}
      user={user}
    >
      <style>{`
        @media print {
          header, aside, .no-print {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
          }
          .print-expand {
            display: block !important;
          }
          .print-page-break {
            break-before: page !important;
            page-break-before: always !important;
          }
          .question-accordion-btn {
            display: flex !important;
            pointer-events: none !important;
            background-color: #F8FAFC !important;
            border-bottom: 1px solid #E2E8F0 !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          .question-title-text {
            white-space: normal !important;
            overflow: visible !important;
            text-overflow: clip !important;
          }
          .question-card-item {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            margin-bottom: 1rem !important;
          }
        }
      `}</style>

      <div className="space-y-6 pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div>
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-violet-900 mb-1.5 cursor-pointer transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span>{report?.interviewType === 'PROJECT_DEFENSE' ? 'Back to Project Defense' : 'Back to Interviews'}</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Interview Report
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium mt-1">
              <span className="flex items-center gap-1 text-slate-700 font-semibold">
                <svg className="w-3.5 h-3.5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
                {report?.role || 'Software Engineer'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {formatDate(report?.completedAt || report?.startedAt)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
                {report?.totalQuestions || questionsList.length || 0} Questions
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 14 10" />
                </svg>
                {formatDuration(report?.durationSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-slate-300 shadow-xs cursor-pointer transition-all"
            >
              <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download Report</span>
            </button>
            <button
              type="button"
              onClick={handleRetakeInterview}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-xs hover:shadow-indigo-500/20 cursor-pointer transition-all"
            >
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
              <span>Retake Interview</span>
            </button>
          </div>
        </div>

        {hasPendingEvaluations && (
          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-900 flex items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full border-2 border-amber-600 border-t-transparent animate-spin shrink-0" />
              <span className="font-semibold">
                Your interview is complete, but some answer evaluations are still processing. Your report will update automatically when they finish.
              </span>
            </div>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
              Live Updating
            </span>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-3xl p-16 border border-slate-200/90 shadow-xs flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-10 h-10 rounded-full border-3 border-violet-600 border-t-transparent animate-spin" />
            <span className="text-sm font-bold text-slate-700">Loading interview evaluation report...</span>
          </div>
        ) : error ? (
          <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-800 space-y-3">
            <p className="text-sm font-bold">{error}</p>
            <button
              type="button"
              onClick={() => loadData(false)}
              className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        ) : report ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between min-w-0">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 tracking-tight mb-4">
                    Overall Score
                  </h2>
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex flex-col items-center">
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 128 128">
                          <circle
                            cx="64"
                            cy="64"
                            r="52"
                            stroke="#F1F5F9"
                            strokeWidth="10"
                            fill="transparent"
                          />
                          <circle
                            cx="64"
                            cy="64"
                            r="52"
                            stroke={performance.ringColor}
                            strokeWidth="10"
                            strokeDasharray={326.7}
                            strokeDashoffset={
                              overallScore10 !== null
                                ? 326.7 - (326.7 * Math.min(Math.max(overallScore10, 0), 10)) / 10
                                : 326.7
                            }
                            strokeLinecap="round"
                            fill="transparent"
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-2xl font-black text-slate-900 leading-none">
                            {formatScoreDisplay(report.overallScore)}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400 mt-0.5">
                            out of 10
                          </span>
                        </div>
                      </div>
                      <span
                        className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-bold border ${performance.badgeClass}`}
                      >
                        {performance.label}
                      </span>
                    </div>

                    <div className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal text-center sm:text-left pt-3 border-t border-slate-100 w-full">
                      {report.summary ||
                        'You completed the mock interview session. Your comprehensive performance analysis highlights strengths in structured communication and key technical fundamentals.'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 tracking-tight mb-4">
                    Category Scores
                  </h2>
                  <div className="space-y-3.5">
                    {categoryScores.map((cat) => {
                      const score10 = formatScore10(cat.score)
                      const pct = score10 !== null ? Math.min(Math.max((score10 / 10) * 100, 0), 100) : 0
                      return (
                        <div key={cat.key} className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl ${cat.iconBg} flex items-center justify-center shrink-0`}>
                            {cat.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
                              <span className="truncate">{cat.label}</span>
                              <span className="text-slate-900 font-extrabold ml-2">
                                {formatScoreDisplay(cat.score)}
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${cat.color} transition-all duration-700 ease-out`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 tracking-tight mb-4">
                    Interview Details
                  </h2>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        Interview Type
                      </span>
                      <span className="font-semibold text-slate-900">
                        {report.interviewType ? String(report.interviewType).replace('_', ' ') : 'Mock Interview'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                        {report.interviewType === 'PROJECT_DEFENSE' || report.projectName ? 'Project' : 'Role / Position'}
                      </span>
                      <span className="font-semibold text-slate-900 truncate max-w-[170px]" title={report.projectName || report.role}>
                        {report.projectName || report.role || 'Software Engineer'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 14 10" />
                        </svg>
                        Difficulty Level
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        {report.difficulty || 'Medium'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        Duration
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatDuration(report.durationSeconds)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        Date
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatDate(report.completedAt || report.startedAt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <span className="text-slate-500 font-medium flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                          <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                        Status
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {report.status === 'COMPLETED' ? 'Completed' : report.status || 'Completed'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-w-0 print-page-break">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 min-w-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                      <path d="M4 22h16" />
                      <path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1-.45-1-1v-2.34" />
                      <path d="M14 14.66V17c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-2.34" />
                      <path d="M18 2H6v7a6 6 0 0 0 12 0V2z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                    Strengths
                  </h3>
                </div>

                {report.strengths && report.strengths.length > 0 ? (
                  <ul className="space-y-3">
                    {report.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                        <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">
                    Strengths analysis will populate as evaluations complete.
                  </p>
                )}
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 min-w-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <circle cx="12" cy="12" r="6" />
                      <circle cx="12" cy="12" r="2" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                    Areas for Improvement
                  </h3>
                </div>

                {report.weaknesses && report.weaknesses.length > 0 ? (
                  <ul className="space-y-3">
                    {report.weaknesses.map((w, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                        <div className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">
                    No major weaknesses identified. Great performance!
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print-page-break">
              <div id="question-feedback-section" className="lg:col-span-8 space-y-4">
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                        Question-wise Feedback
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Detailed feedback for each question with explanations and ideal answers.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 no-print">
                      <select
                        value={questionFilter}
                        onChange={(e) => setQuestionFilter(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer"
                      >
                        <option value="ALL">All Questions ({questionsList.length})</option>
                        <option value="COMPLETED">
                          Evaluated ({questionsList.filter((q) => q.status === 'COMPLETED').length})
                        </option>
                        <option value="PENDING">
                          Pending (
                          {questionsList.filter(
                            (q) => q.status === 'PENDING' || q.status === 'PROCESSING'
                          ).length}
                          )
                        </option>
                      </select>
                    </div>
                  </div>

                  {filteredQuestions.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400">
                      No questions match the selected filter.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredQuestions.map((q) => {
                        const isExpanded = expandedTurns[q.turnNumber]
                        const score10 = formatScore10(q.score)
                        return (
                          <div
                            key={q.turnNumber}
                            className="question-card-item rounded-2xl border border-slate-200/90 overflow-hidden transition-all duration-200"
                          >
                            <button
                              type="button"
                              onClick={() => toggleTurn(q.turnNumber)}
                              className={`question-accordion-btn w-full flex ${
                                isExpanded ? 'items-start' : 'items-center'
                              } justify-between p-4 bg-slate-50/60 hover:bg-slate-50 cursor-pointer text-left transition-colors gap-3`}
                            >
                              <div
                                className={`flex ${
                                  isExpanded ? 'items-start' : 'items-center'
                                } gap-3 min-w-0 flex-1`}
                              >
                                <div
                                  className={`w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                    isExpanded ? 'mt-0.5' : ''
                                  }`}
                                >
                                  {q.turnNumber}
                                </div>
                                <span
                                  className={`question-title-text text-xs sm:text-[13px] font-bold text-slate-900 leading-relaxed ${
                                    isExpanded ? 'whitespace-normal break-words' : 'truncate'
                                  }`}
                                >
                                  {q.question}
                                </span>
                              </div>

                              <div
                                className={`flex items-center gap-3 shrink-0 ${
                                  isExpanded ? 'mt-0.5' : ''
                                }`}
                              >
                                {q.status === 'COMPLETED' && score10 !== null ? (
                                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${getQuestionScoreBadge(score10)}`}>
                                    {score10.toFixed(1)} / 10
                                  </span>
                                ) : q.status === 'FAILED' ? (
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                    Failed
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full border border-amber-600 border-t-transparent animate-spin" />
                                    Evaluating
                                  </span>
                                )}

                                <svg
                                  className={`question-chevron no-print w-4 h-4 text-slate-400 transform transition-transform duration-200 ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline points="6 9 12 15 18 9" />
                                </svg>
                              </div>
                            </button>

                            <div className={`${isExpanded ? 'block' : 'hidden'} print-expand p-4 sm:p-5 bg-white border-t border-slate-100 space-y-4`}>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col justify-start">
                                  <div className="flex items-center gap-2 mb-2 text-violet-700">
                                    <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                      </svg>
                                    </div>
                                    <span className="text-xs font-bold text-slate-900">Your Answer</span>
                                  </div>
                                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                                    {q.answer?.trim() || 'No answer submitted for this question.'}
                                  </p>
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col justify-start">
                                  <div className="flex items-center gap-2 mb-2 text-indigo-700">
                                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                      </svg>
                                    </div>
                                    <span className="text-xs font-bold text-slate-900">Feedback</span>
                                  </div>
                                  {q.status === 'COMPLETED' ? (
                                    <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                                      <p>{q.feedback || 'Answer evaluated.'}</p>
                                      {q.weaknesses && q.weaknesses.length > 0 && (
                                        <div className="pt-1">
                                          <span className="font-semibold text-slate-700 block">Focus area:</span>
                                          <span className="text-slate-600">{q.weaknesses.join(', ')}</span>
                                        </div>
                                      )}
                                    </div>
                                  ) : q.status === 'FAILED' ? (
                                    <p className="text-xs text-rose-600 leading-relaxed">
                                      Evaluation failed for this answer turn.
                                    </p>
                                  ) : (
                                    <p className="text-xs text-amber-700 leading-relaxed">
                                      Evaluation is currently running. Detailed feedback will appear here shortly.
                                    </p>
                                  )}
                                </div>

                                <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-100 flex flex-col justify-start">
                                  <div className="flex items-center gap-2 mb-2 text-amber-700">
                                    <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <path d="M9 18h6" />
                                        <path d="M10 22h4" />
                                        <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5.76.76 1.23 1.52 1.41 2.5" />
                                      </svg>
                                    </div>
                                    <span className="text-xs font-bold text-slate-900">Ideal Answer</span>
                                  </div>
                                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    {q.idealAnswer ||
                                      (q.status === 'COMPLETED'
                                        ? 'A strong answer clearly articulates the core concepts, covers architectural trade-offs, and provides concrete examples.'
                                        : 'Ideal answer reference will be shown once evaluation completes.')}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                      </svg>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                      Recommendations
                    </h3>
                  </div>

                  <ul className="space-y-3">
                    {report.improvementRecommendations && report.improvementRecommendations.length > 0 ? (
                      report.improvementRecommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                          <span className="text-violet-600 font-extrabold mt-0.5 shrink-0">&gt;</span>
                          <span>
                            <strong className="text-slate-900 font-semibold">{rec.topic}:</strong>{' '}
                            {rec.reason}
                          </span>
                        </li>
                      ))
                    ) : (
                      <>
                        <li className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                          <span className="text-violet-600 font-extrabold mt-0.5 shrink-0">&gt;</span>
                          <span>Practice more system design problems with real-world scenarios.</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                          <span className="text-violet-600 font-extrabold mt-0.5 shrink-0">&gt;</span>
                          <span>Strengthen your knowledge of database indexing and optimization.</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                          <span className="text-violet-600 font-extrabold mt-0.5 shrink-0">&gt;</span>
                          <span>Work on explaining architectural decisions and trade-offs.</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                          <span className="text-violet-600 font-extrabold mt-0.5 shrink-0">&gt;</span>
                          <span>Continue solving medium to hard-level questions regularly.</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                        <path d="M9 12H4s.55-3.03 2-4.5c1.62-1.63 5-2.5 5-2.5" />
                        <path d="M12 9v5s3.03-.55 4.5-2c1.63-1.62 2.5-5 2.5-5" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                        Continue Your Preparation
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Based on your interview performance, here are personalized recommendations.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    {practiceCards.map((card, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className={`w-8 h-8 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0 mt-0.5`}>
                            {card.icon}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 truncate">
                              {card.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 leading-tight mt-0.5 line-clamp-2">
                              {card.subtitle}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handlePracticeTopic(card.topic)}
                          className="no-print text-xs font-bold text-violet-700 hover:text-violet-900 shrink-0 inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>Start Practice</span>
                          <span>&rarr;</span>
                        </button>
                      </div>
                    ))}

                    <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                            <polyline points="17 6 23 6 23 12" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            Take Another Mock Interview
                          </h4>
                          <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                            Practice more to improve your score and build confidence.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRetakeInterview}
                        className="no-print text-xs font-bold text-violet-700 hover:text-violet-900 shrink-0 inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>Start Interview</span>
                        <span>&rarr;</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AuthenticatedLayout>
  )
}
