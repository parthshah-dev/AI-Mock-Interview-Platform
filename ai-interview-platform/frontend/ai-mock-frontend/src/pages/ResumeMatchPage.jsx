import { useState, useEffect, useCallback, useMemo } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import ResumeSelector from '../components/match/ResumeSelector'
import JobDescriptionSelector from '../components/match/JobDescriptionSelector'
import MatchReportList from '../components/match/MatchReportList'
import { getAllResumes, resolveResumeDisplayName } from '../services/resumeService'
import { getAllJobDescriptions } from '../services/jobService'
import { getAllMatches, createMatch } from '../services/matchService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function ResumeMatchPage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [resumes, setResumes] = useState([])
  const [jobs, setJobs] = useState([])
  const [matches, setMatches] = useState([])
  const [selectedResumeId, setSelectedResumeId] = useState('')
  const [selectedJobId, setSelectedJobId] = useState('')
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState(null)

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
      const [userData, resumesData, jobsData, matchesData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getAllResumes().catch(() => []),
        getAllJobDescriptions().catch(() => []),
        getAllMatches().catch(() => []),
      ])

      setUser(userData)
      setResumes(resumesData)
      setJobs(jobsData)
      setMatches(matchesData)

      if (resumesData.length > 0 && !selectedResumeId) {
        setSelectedResumeId(String(resumesData[0].id))
      }
      if (jobsData.length > 0 && !selectedJobId) {
        setSelectedJobId(String(jobsData[0].id))
      }
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setPageError('Unable to load matching resources. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [onNavigate, selectedResumeId, selectedJobId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const resumesMap = useMemo(() => {
    const map = {}
    resumes.forEach((r) => {
      map[r.id] = {
        ...r,
        displayName: resolveResumeDisplayName(r),
      }
    })
    return map
  }, [resumes])

  const jobsMap = useMemo(() => {
    const map = {}
    jobs.forEach((j) => {
      map[j.id] = j
    })
    return map
  }, [jobs])

  const handleGenerateMatch = async (e) => {
    e.preventDefault()
    setGenerateError(null)

    if (!selectedResumeId || !selectedJobId) {
      setGenerateError('Please select both a resume and a job description to generate a match report.')
      return
    }

    setIsGenerating(true)

    try {
      const report = await createMatch({
        resumeId: selectedResumeId,
        jobDescriptionId: selectedJobId,
      })

      if (report?.id) {
        if (onNavigate) {
          onNavigate(`/matches/${report.id}`)
        } else {
          window.history.pushState({}, '', `/matches/${report.id}`)
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      } else {
        await loadData()
      }
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setGenerateError(err.message || 'Failed to generate match report. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <AuthenticatedLayout
      currentPath="/resume-match"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Resume – Job Match
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Compare your resume with a job description to find strengths, gaps, and preparation topics.
          </p>
        </div>

        {pageError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center justify-between">
            <span>{pageError}</span>
            <button
              type="button"
              onClick={loadData}
              className="font-bold underline ml-3 cursor-pointer hover:text-rose-800"
            >
              Retry
            </button>
          </div>
        )}

        <form onSubmit={handleGenerateMatch} className="space-y-4">
          <div className="flex flex-col lg:flex-row items-center gap-3 sm:gap-4 relative">
            <ResumeSelector
              resumes={resumes}
              selectedResumeId={selectedResumeId}
              onSelectResume={setSelectedResumeId}
              loading={loading}
              onNavigate={onNavigate}
            />

            <div className="w-10 h-10 rounded-full bg-white border border-slate-200/90 text-slate-400 flex items-center justify-center shrink-0 shadow-xs z-10 my-[-8px] lg:my-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            </div>

            <JobDescriptionSelector
              jobs={jobs}
              selectedJobId={selectedJobId}
              onSelectJob={setSelectedJobId}
              loading={loading}
              onNavigate={onNavigate}
            />
          </div>

          {generateError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{generateError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isGenerating || loading || !selectedResumeId || !selectedJobId}
            className="w-full py-4 px-6 rounded-2xl text-sm sm:text-base font-bold text-white bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-700 hover:from-violet-500 hover:via-indigo-500 hover:to-violet-600 active:scale-[0.99] shadow-lg shadow-violet-500/25 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <svg className="w-5 h-5 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Analyzing Compatibility & Generating Report...</span>
              </>
            ) : (
              <>
                <span>Generate Match Report</span>
                <span className="text-lg leading-none">&rarr;</span>
              </>
            )}
          </button>
        </form>

        <div className="p-4 rounded-2xl bg-violet-50/60 border border-violet-100/80 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
            Get a detailed analysis of how well your resume matches the job requirements, including matching skills, gaps and preparation recommendations.
          </p>
        </div>

        <MatchReportList
          reports={matches}
          resumesMap={resumesMap}
          jobsMap={jobsMap}
          loading={loading}
          onNavigate={onNavigate}
        />
      </div>
    </AuthenticatedLayout>
  )
}
