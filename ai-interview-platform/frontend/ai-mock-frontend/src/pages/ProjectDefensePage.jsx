import { useState, useEffect, useCallback, useMemo } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import {
  getProjectDefenseProjects,
  startProjectDefense,
  fetchMockUsage,
} from '../services/interviewService'
import { getAllResumes, resolveResumeDisplayName } from '../services/resumeService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

const PROJECT_ICON_PALETTES = [
  {
    bg: 'bg-violet-100/90 text-violet-700 border-violet-200',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    bg: 'bg-emerald-100/90 text-emerald-700 border-emerald-200',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
  },
  {
    bg: 'bg-amber-100/90 text-amber-700 border-amber-200',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    bg: 'bg-blue-100/90 text-blue-700 border-blue-200',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    bg: 'bg-purple-100/90 text-purple-700 border-purple-200',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
  },
  {
    bg: 'bg-rose-100/90 text-rose-700 border-rose-200',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
]

export default function ProjectDefensePage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [resumes, setResumes] = useState([])
  const [selectedResumeFilter, setSelectedResumeFilter] = useState('ALL')
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  const [difficulty, setDifficulty] = useState('MEDIUM')
  const [questionCount, setQuestionCount] = useState(10)

  const [usage, setUsage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isStarting, setIsStarting] = useState(false)
  const [howItWorksOpen, setHowItWorksOpen] = useState(false)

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
      const [userData, projectList, resumeList, usageData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getProjectDefenseProjects().catch(() => []),
        getAllResumes().catch(() => []),
        fetchMockUsage().catch(() => null),
      ])

      setUser(userData)
      setProjects(projectList || [])
      setResumes(resumeList || [])
      setUsage(usageData)

      if (projectList && projectList.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projectList[0].projectId)
      }
    } catch (err) {
      setError(err.message || 'Failed to load project defense data.')
    } finally {
      setLoading(false)
    }
  }, [onNavigate, selectedProjectId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const resumeMap = useMemo(() => {
    const map = {}
    resumes.forEach((r) => {
      map[r.id] = r
    })
    return map
  }, [resumes])

  const filteredProjects = useMemo(() => {
    if (selectedResumeFilter === 'ALL') {
      return projects
    }
    return projects.filter((p) => String(p.resumeId) === String(selectedResumeFilter))
  }, [projects, selectedResumeFilter])

  const selectedProject = useMemo(() => {
    return projects.find((p) => p.projectId === selectedProjectId) || null
  }, [projects, selectedProjectId])

  const isQuotaExhausted = useMemo(() => {
    if (!usage) return false
    if (usage.exempt) return false
    if (usage.hasPersonalKey || usage.isPrivileged) return false
    if (usage.mockLimit !== null && usage.mockLimit !== undefined && usage.usedStarts !== null && usage.usedStarts !== undefined) {
      return usage.usedStarts >= usage.mockLimit
    }
    return false
  }, [usage])

  const handleStartDefense = async () => {
    if (!selectedProject || isStarting || loading) return
    if (isQuotaExhausted) return

    setIsStarting(true)
    setError(null)

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const prime = new SpeechSynthesisUtterance(' ')
        prime.volume = 0.01
        window.speechSynthesis.speak(prime)
      } catch {}
    }

    try {
      const response = await startProjectDefense({
        resumeId: selectedProject.resumeId,
        projectId: selectedProject.projectId,
        difficulty,
        questionCount: Number(questionCount),
      })

      const targetId = response?.sessionId || response?.id
      if (!targetId) {
        throw new Error('Interview initialization response did not include a valid session ID.')
      }

      if (onNavigate) {
        onNavigate(`/interviews/${targetId}`, { session: response })
      } else {
        window.history.pushState({ session: response }, '', `/interviews/${targetId}`)
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } catch (err) {
      setError(err.message || 'Failed to start Project Defense. Please try again.')
      setIsStarting(false)
    }
  }

  const handleViewResume = () => {
    const targetResumeId = selectedProject ? selectedProject.resumeId : resumes[0]?.id
    if (!targetResumeId) return

    if (onNavigate) {
      onNavigate(`/resumes/${targetResumeId}`)
    } else {
      window.history.pushState({}, '', `/resumes/${targetResumeId}`)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const formatResumeDate = (dateStr) => {
    if (!dateStr) return null
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    } catch {
      return null
    }
  }

  return (
    <AuthenticatedLayout currentPath="/project-defense" onNavigate={onNavigate} user={user}>
      <div className="space-y-6 pb-16 animate-in fade-in duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Project Defense
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Get ready to explain, defend, and discuss your real projects with AI-powered technical interviews.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHowItWorksOpen(true)}
            className="self-start sm:self-auto px-4 py-2 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs hover:border-slate-300 transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>How it works?</span>
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center justify-between animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <svg className="w-5 h-5 text-rose-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="font-medium">{error}</span>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="text-xs font-bold underline hover:text-rose-900 cursor-pointer shrink-0 ml-3"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-[#EEF3FC] rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden flex flex-col justify-center min-h-[210px] sm:min-h-[230px]">
            <div className="absolute right-0 bottom-0 top-0 w-[52%] sm:w-[50%] md:w-[48%] pointer-events-none select-none flex items-end justify-end">
              <img
                src="/Focused Developer and Project Dashboard.png"
                alt="Showcase Projects"
                className="h-full w-full object-contain object-right-bottom"
              />
            </div>

            <div className="space-y-3 max-w-[56%] sm:max-w-[48%] z-10 relative text-left">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Showcase Your Projects <br className="hidden sm:inline" />with Confidence
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Practice explaining your real-world projects. Get asked in-depth technical questions, discuss design decisions, handle trade-offs, and improve your communication skills.
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between text-left space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="2" x2="12" y2="6" />
                  <line x1="12" y1="18" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
                  <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="6" y2="12" />
                  <line x1="18" y1="12" x2="22" y2="12" />
                  <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" />
                  <line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
                </svg>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                Tips for a Great Project Defense
              </h3>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li className="flex items-start gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span>Be ready to explain the problem you solved</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span>Discuss your technical choices and architecture</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span>Explain challenges and how you overcame them</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span>Talk about trade-offs and possible improvements</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span>Be prepared for follow-up and deeper questions</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  Select a Project
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Choose a project from your resume to start a project-specific interview.
                </p>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
                {resumes.length > 1 && projects.length > 0 && (
                  <div className="relative inline-flex items-center">
                    <select
                      id="resume-filter-select"
                      aria-label="Filter by resume"
                      value={selectedResumeFilter}
                      onChange={(e) => {
                        const val = e.target.value
                        setSelectedResumeFilter(val)
                        if (val !== 'ALL') {
                          const match = projects.find((p) => String(p.resumeId) === String(val))
                          if (match) setSelectedProjectId(match.projectId)
                        }
                      }}
                      className="appearance-none pl-3 pr-8 py-1.5 rounded-xl border border-slate-200/90 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 shadow-2xs transition-all cursor-pointer max-w-[220px] truncate"
                    >
                      <option value="ALL">All Resumes ({projects.length} projects)</option>
                      {resumes.map((r) => {
                        const rName = resolveResumeDisplayName(r)
                        const count = projects.filter((p) => p.resumeId === r.id).length
                        return (
                          <option key={r.id} value={String(r.id)}>
                            {rName} ({count})
                          </option>
                        )
                      })}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}

                {resumes.length > 0 && (
                  <button
                    type="button"
                    onClick={handleViewResume}
                    className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    <span>View Resume</span>
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs animate-pulse space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-200" />
                        <div className="h-4 w-32 bg-slate-200 rounded" />
                      </div>
                      <div className="w-5 h-5 rounded-full bg-slate-200" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-full bg-slate-100 rounded" />
                      <div className="h-3 w-4/5 bg-slate-100 rounded" />
                    </div>
                    <div className="flex gap-2">
                      <div className="h-6 w-14 bg-slate-100 rounded-md" />
                      <div className="h-6 w-16 bg-slate-100 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            ) : resumes.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 sm:p-12 border border-slate-200/80 shadow-xs text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="11" x2="12" y2="17" />
                    <line x1="9" y1="14" x2="15" y2="14" />
                  </svg>
                </div>
                <div className="max-w-md mx-auto space-y-1.5">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                    No Analyzed Resumes Found
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                    Project Defense requires an analyzed resume to automatically extract your technical projects. Upload and analyze your resume first.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('/resumes')}
                    className="py-2.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm shadow-violet-500/25 active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Analyze Resume Now</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              </div>
            ) : projects.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 sm:p-12 border border-slate-200/80 shadow-xs text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                </div>
                <div className="max-w-md mx-auto space-y-1.5">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                    No Projects Found in Resume
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                    Your analyzed resume did not have identifiable technical projects extracted. Upload a resume with detailed project descriptions and technologies to practice.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('/resumes')}
                    className="py-2.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm shadow-violet-500/25 active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Upload Technical Resume</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200/80 text-center space-y-2">
                <p className="text-xs sm:text-sm font-bold text-slate-700">
                  No projects found for the selected resume.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedResumeFilter('ALL')}
                  className="text-xs font-bold text-violet-600 hover:underline cursor-pointer"
                >
                  View All Projects
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredProjects.map((project, idx) => {
                  const isSelected = selectedProjectId === project.projectId
                  const palette = PROJECT_ICON_PALETTES[idx % PROJECT_ICON_PALETTES.length]
                  const resumeItem = resumeMap[project.resumeId]
                  const resumeDisplayName = resolveResumeDisplayName(resumeItem)
                  const resumeDate = formatResumeDate(project.resumeCreatedAt || resumeItem?.createdAt)

                  return (
                    <div
                      key={project.projectId}
                      onClick={() => setSelectedProjectId(project.projectId)}
                      className={`rounded-2xl p-5 border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between group ${isSelected
                          ? 'border-2 border-[#6545FF] bg-violet-50/15 shadow-sm ring-2 ring-violet-500/20'
                          : 'border-slate-200/80 bg-white hover:border-violet-200 hover:shadow-xs'
                        }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${palette.bg}`}>
                              {palette.icon}
                            </div>
                            <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug truncate" title={project.name}>
                              {project.name}
                            </h3>
                          </div>

                          <div className="shrink-0 mt-0.5">
                            {isSelected ? (
                              <div className="w-5 h-5 rounded-full border-2 border-violet-600 flex items-center justify-center bg-violet-600 shadow-2xs">
                                <div className="w-2 h-2 rounded-full bg-white" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-slate-300 bg-white group-hover:border-slate-400 transition-colors" />
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-400 font-medium">
                          {resumeDate && (
                            <span className="flex items-center gap-1 text-slate-500">
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                              </svg>
                              <span>{resumeDate}</span>
                            </span>
                          )}
                          {resumes.length > 1 && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold truncate max-w-[150px]">
                              {resumeDisplayName}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed font-normal line-clamp-3 min-h-[44px]">
                          {project.description || 'No detailed description provided for this project in the resume.'}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 mt-3">
                        {project.technologies && project.technologies.length > 0 ? (
                          project.technologies.slice(0, 4).map((tech, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200/70"
                            >
                              {tech}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">No technologies listed</span>
                        )}
                        {project.technologies && project.technologies.length > 4 && (
                          <span className="text-[11px] font-bold text-violet-600">
                            +{project.technologies.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-6 sticky top-6 text-left">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                Interview Configuration
              </h3>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { key: 'EASY', label: 'Easy', dot: 'bg-emerald-500' },
                  { key: 'MEDIUM', label: 'Medium', dot: 'bg-amber-500' },
                  { key: 'HARD', label: 'Hard', dot: 'bg-rose-500' },
                ].map((item) => {
                  const isActive = difficulty === item.key
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setDifficulty(item.key)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${isActive
                          ? 'border-2 border-violet-600 bg-violet-50/40 text-violet-900 shadow-2xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label htmlFor="question-count-select" className="text-xs font-bold text-slate-700 block mb-2">
                Number of Questions
              </label>
              <div className="relative">
                <select
                  id="question-count-select"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full appearance-none bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all cursor-pointer pr-10"
                >
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                  <option value={20}>20 Questions</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 font-medium mt-1.5 block">
                Choose between 5 to 20 questions
              </span>
            </div>

            {isQuotaExhausted && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-amber-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>Daily Free Quota Reached</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-700">
                  You have used your 2 free mock interviews for today. Switch to your personal Gemini API key for unlimited interviews.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('/settings/ai-provider')}
                  className="font-bold text-violet-700 underline hover:text-violet-900 block pt-1 cursor-pointer"
                >
                  Go to AI Provider Settings &rarr;
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={!selectedProject || isStarting || loading || isQuotaExhausted}
              onClick={handleStartDefense}
              className="w-full py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isStarting ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Preparing Interview...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  <span>Start Project Defense</span>
                  <span>&rarr;</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {howItWorksOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 animate-in zoom-in-95 duration-150 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                    How Project Defense Works
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Technical interview on your actual codebase and design
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setHowItWorksOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    Select a Project from Your Resume
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                    Choose from projects extracted during resume analysis. AI uses the project name, description, and technology stack.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    Configure Interview Depth
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                    Select difficulty (Easy, Medium, Hard) and question count (5-20). The interview strategy establishes a balanced evaluation rubric.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    Defend Architecture &amp; Decisions
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                    Answer through voice or text. The AI probes end-to-end data flow, technology trade-offs, scaling bottlenecks, reliability, and edge cases.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setHowItWorksOpen(false)}
                className="py-2.5 px-6 rounded-xl text-xs sm:text-sm font-bold text-white bg-violet-600 hover:bg-violet-700 shadow-sm transition-all cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  )
}
