import { useState, useEffect, useMemo, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import {
  getAllJobDescriptions,
  analyzeJobDescription,
  getAllMatches,
} from '../services/jobService'
import { fetchCurrentUser } from '../services/dashboardService'
import { isAuthenticated, clearAuthTokens, getValidAccessToken } from '../services/authService'

export default function JobDescriptionPage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [jobs, setJobs] = useState([])
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState(null)
  const [jdText, setJdText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [sortBy, setSortBy] = useState('recent')

  const loadData = useCallback(async () => {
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
    setPageError(null)

    try {
      const [userData, jobsData, matchesData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getAllJobDescriptions(),
        getAllMatches().catch(() => []),
      ])
      setUser(userData)
      setJobs(jobsData)
      setMatches(matchesData)
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setPageError('Unable to load job descriptions. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [onNavigate])

  useEffect(() => {
    loadData()
  }, [loadData])

  const formatDate = (dateString) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return dateString
    }
  }

  const formatRelativeTime = (dateString) => {
    if (!dateString) return 'Never'
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
      if (diffDays <= 0) return 'Today'
      if (diffDays === 1) return 'Yesterday'
      if (diffDays < 7) return `${diffDays} days ago`
      const weeks = Math.floor(diffDays / 7)
      if (weeks < 4) return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`
      const months = Math.floor(diffDays / 30)
      return `${months} ${months === 1 ? 'month' : 'months'} ago`
    } catch {
      return 'Recently'
    }
  }

  const handleAnalyzeSubmit = async (e) => {
    e.preventDefault()
    setSubmitError(null)

    const trimmed = jdText.trim()
    if (!trimmed) {
      setSubmitError('Please enter a job description to analyze.')
      return
    }

    if (trimmed.length > 20000) {
      setSubmitError('Job description exceeds the maximum limit of 20,000 characters.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await analyzeJobDescription(trimmed)
      setJdText('')

      if (response?.id) {
        if (onNavigate) {
          onNavigate(`/jobs/${response.id}`)
        } else {
          window.history.pushState({}, '', `/jobs/${response.id}`)
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      } else {
        await loadData()
      }
    } catch (err) {
      setSubmitError(err.message || 'Failed to analyze job description. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const matchesByJdId = useMemo(() => {
    const map = {}
    if (Array.isArray(matches)) {
      matches.forEach((m) => {
        if (m.jobDescriptionId) {
          map[m.jobDescriptionId] = m
        }
      })
    }
    return map
  }, [matches])

  const avgMatchScore = useMemo(() => {
    if (!matches || matches.length === 0) return null
    const validScores = matches.filter((m) => typeof m.overallScore === 'number' && !isNaN(m.overallScore))
    if (validScores.length === 0) return null
    const sum = validScores.reduce((acc, curr) => acc + curr.overallScore, 0)
    const avg = sum / validScores.length
    return (avg > 10 ? avg / 10 : avg).toFixed(1)
  }, [matches])

  const sortedJobs = useMemo(() => {
    const list = [...jobs]
    if (sortBy === 'recent') {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    } else if (sortBy === 'oldest') {
      list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
    } else if (sortBy === 'title') {
      list.sort((a, b) => (a.jobTitle || '').localeCompare(b.jobTitle || ''))
    }
    return list
  }, [jobs, sortBy])

  const totalJds = jobs.length
  const analyzedJds = jobs.length
  const lastAnalyzedDate = jobs.length > 0
    ? [...jobs].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0]?.createdAt
    : null

  const renderCompanyAvatar = (company, title) => {
    const name = company?.trim() || title?.trim() || 'JD'
    const lower = name.toLowerCase()

    if (lower.includes('google')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 font-bold text-sm flex items-center justify-center border border-red-100 shrink-0 shadow-xs">
          G
        </div>
      )
    }

    if (lower.includes('microsoft')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 font-bold text-sm flex items-center justify-center border border-sky-100 shrink-0 shadow-xs">
          M
        </div>
      )
    }

    if (lower.includes('amazon')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 font-bold text-sm flex items-center justify-center border border-amber-100 shrink-0 shadow-xs">
          a
        </div>
      )
    }

    if (lower.includes('atlassian')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold text-sm flex items-center justify-center border border-blue-100 shrink-0 shadow-xs">
          A
        </div>
      )
    }

    const initial = name.slice(0, 2).toUpperCase()
    return (
      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
        {initial}
      </div>
    )
  }

  return (
    <AuthenticatedLayout
      currentPath="/jobs"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6 sm:space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Job Description Analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Analyze job descriptions to understand requirements and prepare better.
          </p>
        </div>

        {pageError && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between text-xs sm:text-sm text-rose-700">
            <span>{pageError}</span>
            <button
              type="button"
              onClick={loadData}
              className="font-bold underline ml-3 cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <div>
              {loading ? (
                <div className="h-6 w-12 bg-slate-200 rounded animate-pulse mb-1" />
              ) : (
                <div className="text-2xl font-bold text-slate-900 leading-none mb-1">
                  {totalJds}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-700">
                Job Descriptions
              </div>
              <div className="text-[11px] text-slate-400">
                Total analyzed
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              {loading ? (
                <div className="h-6 w-12 bg-slate-200 rounded animate-pulse mb-1" />
              ) : (
                <div className="text-2xl font-bold text-slate-900 leading-none mb-1">
                  {analyzedJds}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-700">
                Analyzed
              </div>
              <div className="text-[11px] text-slate-400">
                Successfully processed
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              {loading ? (
                <div className="h-6 w-20 bg-slate-200 rounded animate-pulse mb-1" />
              ) : (
                <div className="text-lg sm:text-xl font-bold text-slate-900 leading-none mb-1">
                  {formatRelativeTime(lastAnalyzedDate)}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-700">
                Last analyzed
              </div>
              <div className="text-[11px] text-slate-400">
                Most recent JD
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <div>
              {loading ? (
                <div className="h-6 w-12 bg-slate-200 rounded animate-pulse mb-1" />
              ) : (
                <div className="text-2xl font-bold text-slate-900 leading-none mb-1">
                  {avgMatchScore ? avgMatchScore : '—'}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-700">
                Avg. Match Score
              </div>
              <div className="text-[11px] text-slate-400">
                {avgMatchScore ? 'Across all JDs' : 'No match reports yet'}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
          <form onSubmit={handleAnalyzeSubmit}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Analyze a New Job Description
                </h2>
                <p className="text-xs text-slate-500">
                  Paste the job description text below to analyze job requirements, skills, and key topics.
                </p>
              </div>
            </div>

            <div className="mt-4 relative">
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                disabled={isSubmitting}
                rows={7}
                placeholder="Paste the complete job description here..."
                className="w-full p-4 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all resize-y leading-relaxed disabled:bg-slate-50"
              />
              <div className="absolute right-3 bottom-3 text-[11px] font-medium text-slate-400 pointer-events-none">
                {jdText.length} / 20000
              </div>
            </div>

            {submitError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {submitError}
              </div>
            )}

            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <div className="text-xs text-slate-400">
                Supports technical roles, responsibilities, competencies, and system topics.
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !jdText.trim()}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 disabled:opacity-50 transition-all cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {isSubmitting && (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                )}
                <span>{isSubmitting ? 'Analyzing...' : 'Analyze Job Description →'}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Your Job Descriptions
            </h2>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
              >
                <option value="recent">Most Recent</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Title</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : sortedJobs.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              </div>
              <p className="text-sm font-semibold text-slate-700 mb-1">
                No job descriptions yet
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
                Paste a job description above to discover the skills and topics you should prepare for.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sortedJobs.map((job) => {
                const match = matchesByJdId[job.id]
                const formattedDate = formatDate(job.createdAt)
                const title = job.jobTitle || 'Target Role'
                const company = job.company || 'Company not specified'
                const matchScoreDisplay = match && typeof match.overallScore === 'number'
                  ? (match.overallScore > 10 ? match.overallScore / 10 : match.overallScore).toFixed(1)
                  : null

                return (
                  <div
                    key={job.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {renderCompanyAvatar(job.company, title)}
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (onNavigate) {
                              onNavigate(`/jobs/${job.id}`)
                            } else {
                              window.history.pushState({}, '', `/jobs/${job.id}`)
                              window.dispatchEvent(new PopStateEvent('popstate'))
                            }
                          }}
                          className="text-sm font-bold text-slate-900 hover:text-violet-600 transition-colors truncate block text-left cursor-pointer"
                        >
                          {title}
                        </button>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {company} &bull; Added on {formattedDate || 'Recently'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-semibold text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>Analyzed</span>
                        {matchScoreDisplay ? (
                          <span className="text-emerald-600/70 hidden md:inline">
                            &bull; Match Score: {matchScoreDisplay}/10
                          </span>
                        ) : job.experienceLevel ? (
                          <span className="text-emerald-600/70 hidden md:inline">
                            &bull; {job.experienceLevel}
                          </span>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigate) {
                            onNavigate(`/jobs/${job.id}`)
                          } else {
                            window.history.pushState({}, '', `/jobs/${job.id}`)
                            window.dispatchEvent(new PopStateEvent('popstate'))
                          }
                        }}
                        className="w-9 h-9 rounded-xl border border-slate-200 hover:border-violet-300 hover:bg-violet-50 text-slate-500 hover:text-violet-600 flex items-center justify-center transition-all cursor-pointer"
                        title="View Details"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </AuthenticatedLayout>
  )
}
