import { useState, useEffect, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import { getInterviewReport } from '../services/interviewService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function InterviewReportPage({ interviewId, onNavigate }) {
  const [user, setUser] = useState(null)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = useCallback(async () => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) onNavigate('/login')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [userData, reportData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getInterviewReport(interviewId),
      ])

      setUser(userData)
      setReport(reportData)
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setError(err.message || 'Failed to load interview report.')
    } finally {
      setLoading(false)
    }
  }, [interviewId, onNavigate])

  useEffect(() => {
    loadData()
  }, [loadData])

  const getScoreBadge = (score) => {
    if (score === null || score === undefined) {
      return { text: 'Pending', bg: 'bg-slate-100 text-slate-600 border-slate-200' }
    }
    if (score >= 80) {
      return { text: 'Strong Performance', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
    }
    if (score >= 65) {
      return { text: 'Good Candidate', bg: 'bg-blue-50 text-blue-700 border-blue-200' }
    }
    if (score >= 50) {
      return { text: 'Moderate Match', bg: 'bg-amber-50 text-amber-700 border-amber-200' }
    }
    return { text: 'Needs Improvement', bg: 'bg-rose-50 text-rose-700 border-rose-200' }
  }

  const formatScore = (val) => {
    if (val === null || val === undefined) return '—'
    return Math.round(val)
  }

  const badge = getScoreBadge(report?.overallScore)

  return (
    <AuthenticatedLayout
      currentPath="/interviews/new"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('/dashboard')
                } else {
                  window.history.pushState({}, '', '/dashboard')
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-violet-900 mb-2 cursor-pointer transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span>Back to Dashboard</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Interview Evaluation Report
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Performance analysis and adaptive rubrics for Session #{interviewId}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('/interviews/new')
                } else {
                  window.history.pushState({}, '', '/interviews/new')
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }
              }}
              className="py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm cursor-pointer transition-all"
            >
              Start New Mock &rarr;
            </button>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-200/90 shadow-xs flex flex-col items-center justify-center text-center space-y-3 animate-pulse">
            <div className="w-12 h-12 rounded-full border-3 border-violet-600 border-t-transparent animate-spin" />
            <span className="text-sm font-bold text-slate-700">Loading interview evaluation...</span>
          </div>
        ) : error ? (
          <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-800 space-y-3">
            <p className="text-sm font-bold">{error}</p>
            <button
              type="button"
              onClick={loadData}
              className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        ) : report ? (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-50 text-violet-700 border border-violet-200">
                      {report.role || 'Software Engineer'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                      {report.difficulty || 'MEDIUM'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                      {report.interviewType || 'TECHNICAL'}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Overall Performance
                  </h2>
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900 block leading-none">
                      {formatScore(report.overallScore)}
                      <span className="text-base text-slate-400 font-semibold">/100</span>
                    </span>
                    <span
                      className={`inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-bold border ${badge.bg}`}
                    >
                      {badge.text}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Questions
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 block mt-1">
                    {report.totalQuestions || 0} Total
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Evaluated
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 block mt-1">
                    {report.evaluatedQuestions || 0} Turns
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Pending
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 block mt-1">
                    {report.pendingEvaluations || 0} Processing
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Status
                  </span>
                  <span className="text-lg font-extrabold text-emerald-600 block mt-1">
                    {report.evaluationCompleted ? 'Finalized' : 'Evaluating'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <svg className="w-4 h-4 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Key Strengths
                  </h3>
                </div>

                {report.strengths && report.strengths.length > 0 ? (
                  <ul className="space-y-2.5">
                    {report.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                        <span className="leading-relaxed">{str}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">Strengths analysis will populate as evaluations complete.</p>
                )}
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <svg className="w-4 h-4 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Areas for Growth
                  </h3>
                </div>

                {report.weaknesses && report.weaknesses.length > 0 ? (
                  <ul className="space-y-2.5">
                    {report.weaknesses.map((w, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                        <span className="leading-relaxed">{w}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">No major weaknesses identified.</p>
                )}
              </div>
            </div>

            {report.improvementRecommendations && report.improvementRecommendations.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-violet-50 text-[#6545FF] flex items-center justify-center">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Actionable Improvement Recommendations
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.improvementRecommendations.map((rec, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{rec.topic}</span>
                        {rec.priority && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-700">
                            {rec.priority}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{rec.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </AuthenticatedLayout>
  )
}
