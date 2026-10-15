import { useState, useEffect, useMemo, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import { getJobDescriptionById, getAllMatches } from '../services/jobService'
import { fetchCurrentUser } from '../services/dashboardService'
import { isAuthenticated, clearAuthTokens, getValidAccessToken } from '../services/authService'

export default function JobDescriptionDetailPage({ jobId, onNavigate }) {
  const [user, setUser] = useState(null)
  const [job, setJob] = useState(null)
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isExpanded, setIsExpanded] = useState(false)

  const loadJobDetails = useCallback(async () => {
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
      const [userData, jobData, matchesData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getJobDescriptionById(jobId),
        getAllMatches().catch(() => []),
      ])
      setUser(userData)
      setJob(jobData)
      setMatches(matchesData)
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setError(err.message || 'Job description not found or unavailable.')
    } finally {
      setLoading(false)
    }
  }, [jobId, onNavigate])

  useEffect(() => {
    loadJobDetails()
  }, [loadJobDetails])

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

  const matchReport = useMemo(() => {
    if (!matches || !job?.id) return null
    return matches.find((m) => m.jobDescriptionId === job.id) || null
  }, [matches, job])

  const matchScoreValue = useMemo(() => {
    if (!matchReport || typeof matchReport.overallScore !== 'number') return null
    const raw = matchReport.overallScore
    return raw > 10 ? (raw / 10).toFixed(1) : raw.toFixed(1)
  }, [matchReport])

  const renderCompanyAvatar = (company, title) => {
    const name = company?.trim() || title?.trim() || 'JD'
    const lower = name.toLowerCase()

    if (lower.includes('google')) {
      return (
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 font-bold text-xl flex items-center justify-center border border-red-100 shrink-0 shadow-sm">
          G
        </div>
      )
    }

    if (lower.includes('microsoft')) {
      return (
        <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 font-bold text-xl flex items-center justify-center border border-sky-100 shrink-0 shadow-sm">
          M
        </div>
      )
    }

    if (lower.includes('amazon')) {
      return (
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 font-bold text-xl flex items-center justify-center border border-amber-100 shrink-0 shadow-sm">
          a
        </div>
      )
    }

    if (lower.includes('atlassian')) {
      return (
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 font-bold text-xl flex items-center justify-center border border-blue-100 shrink-0 shadow-sm">
          A
        </div>
      )
    }

    const initial = name.slice(0, 2).toUpperCase()
    return (
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-base flex items-center justify-center shrink-0 shadow-md shadow-violet-500/20">
        {initial}
      </div>
    )
  }

  const jobTitle = job?.jobTitle || 'Target Position'
  const companyName = job?.company || 'Company not specified'
  const experienceRequirement = job?.yearsOfExperience || job?.experienceLevel || 'Experience specified in details'

  return (
    <AuthenticatedLayout
      currentPath="/jobs"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate ? onNavigate('/jobs') : (window.history.pushState({}, '', '/jobs'), window.dispatchEvent(new PopStateEvent('popstate')))}
            className="hover:text-violet-600 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>&larr;</span>
            <span>Job Descriptions</span>
          </button>
          <span>/</span>
          <span className="text-slate-600 truncate max-w-xs">{jobTitle}</span>
        </div>

        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Job Description Overview
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>Analysis Complete</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Here's the extracted information and analysis from this job description.
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center mb-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {error}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              The requested job description could not be retrieved.
            </p>
            <button
              type="button"
              onClick={() => onNavigate ? onNavigate('/jobs') : (window.history.pushState({}, '', '/jobs'), window.dispatchEvent(new PopStateEvent('popstate')))}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 shadow-sm cursor-pointer"
            >
              Back to Job Descriptions
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-44 bg-white rounded-2xl p-6 border border-slate-100 shadow-xs" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="h-48 bg-white rounded-2xl border border-slate-100" />
                <div className="h-48 bg-white rounded-2xl border border-slate-100" />
              </div>
              <div className="space-y-6">
                <div className="h-64 bg-white rounded-2xl border border-slate-100" />
                <div className="h-48 bg-white rounded-2xl border border-slate-100" />
              </div>
            </div>
          </div>
        ) : job && !error ? (
          <>
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
                  {renderCompanyAvatar(job.company, jobTitle)}

                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                      {jobTitle}
                    </h2>
                    <div className="text-sm font-semibold text-slate-600 mt-0.5">
                      {companyName}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-slate-500 mt-2.5">
                      <span className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-violet-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>Full-time</span>
                      </span>

                      <span className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-violet-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                        <span>{experienceRequirement}</span>
                      </span>

                      {job.createdAt && (
                        <span className="flex items-center gap-1.5">
                          <svg className="w-3.5 h-3.5 text-violet-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          <span>Added on {formatDate(job.createdAt)}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 mt-4 leading-relaxed max-w-3xl">
                      Role targeting {jobTitle} at {companyName}. Structured analysis extracts core engineering proficiencies, expected delivery responsibilities, and system design competencies.
                    </p>
                  </div>
                </div>

                {matchScoreValue ? (
                  <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 shrink-0 self-center lg:self-auto min-w-[130px]">
                    <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 leading-none">
                      {matchScoreValue}<span className="text-sm font-bold text-emerald-600/80">/10</span>
                    </div>
                    <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider mt-1.5">
                      Match Score
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl bg-violet-50/60 border border-violet-100 shrink-0 self-center lg:self-auto min-w-[130px]">
                    <div className="text-xs font-bold text-violet-800 uppercase tracking-wider">
                      Target Role
                    </div>
                    <div className="text-[11px] text-violet-600 mt-0.5">
                      AI Analyzed
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-violet-600 font-mono">
                        &lt;/&gt;
                      </span>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Required Skills
                      </h3>
                    </div>
                    {job.requiredSkills && (
                      <span className="text-xs font-semibold text-slate-400">
                        {job.requiredSkills.length} skills identified
                      </span>
                    )}
                  </div>

                  {!job.requiredSkills || job.requiredSkills.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No specific skills extracted from this job description.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {job.requiredSkills.map((skill, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50/70 text-indigo-700 border border-indigo-100/80 shadow-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {Array.isArray(job.preferredSkills) && job.preferredSkills.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-700 mb-2.5">
                        Preferred Skills ({job.preferredSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {job.preferredSkills.map((skill, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {Array.isArray(job.softSkills) && job.softSkills.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-700 mb-2.5">
                        Soft Skills & Competencies ({job.softSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {job.softSkills.map((skill, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-50 text-violet-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      Experience Requirements
                    </h3>
                  </div>

                  <div className="mb-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                      {experienceRequirement}
                    </span>
                  </div>

                  {Array.isArray(job.educationRequirements) && job.educationRequirements.length > 0 ? (
                    <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                      {job.educationRequirements.map((edu, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-violet-500 font-bold">&bull;</span>
                          <span>{edu}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <span className="text-violet-500 font-bold">&bull;</span>
                        <span>Relevant practical experience matching {jobTitle} standards.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-violet-500 font-bold">&bull;</span>
                        <span>Demonstrated problem-solving ability in production architectures.</span>
                      </li>
                    </ul>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="8" y1="6" x2="21" y2="6" />
                          <line x1="8" y1="12" x2="21" y2="12" />
                          <line x1="8" y1="18" x2="21" y2="18" />
                          <line x1="3" y1="6" x2="3.01" y2="6" />
                          <line x1="3" y1="12" x2="3.01" y2="12" />
                          <line x1="3" y1="18" x2="3.01" y2="18" />
                        </svg>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Key Responsibilities
                      </h3>
                    </div>
                    {job.responsibilities && (
                      <span className="text-xs font-semibold text-slate-400">
                        {job.responsibilities.length} responsibilities
                      </span>
                    )}
                  </div>

                  {!job.responsibilities || job.responsibilities.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No responsibilities explicitly extracted.
                    </p>
                  ) : (
                    <ul className="space-y-2.5 text-xs text-slate-600">
                      {job.responsibilities.map((resp, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="text-emerald-500 font-bold shrink-0 mt-0.5">&bull;</span>
                          <span className="leading-relaxed">{resp}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                        </svg>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Technical Topics
                      </h3>
                    </div>
                    {job.technicalTopics && (
                      <span className="text-xs font-semibold text-slate-400">
                        {job.technicalTopics.length} key topics
                      </span>
                    )}
                  </div>

                  {!job.technicalTopics || job.technicalTopics.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No technical topics extracted.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {job.technicalTopics.map((topic, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-100 shadow-xs"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {job.originalJobDescription && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Original Job Description
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        The complete job description you provided.
                      </p>
                    </div>
                  </div>

                  {job.originalJobDescription.length > 400 && (
                    <button
                      type="button"
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="text-xs font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
                    >
                      {isExpanded ? 'Show Less ↑' : 'Show Full Description →'}
                    </button>
                  )}
                </div>

                <div
                  className={`mt-3 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed transition-all ${
                    !isExpanded && job.originalJobDescription.length > 400
                      ? 'max-h-40 overflow-hidden relative'
                      : ''
                  }`}
                >
                  {job.originalJobDescription}
                  {!isExpanded && job.originalJobDescription.length > 400 && (
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-50 to-transparent pointer-events-none" />
                  )}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </AuthenticatedLayout>
  )
}
