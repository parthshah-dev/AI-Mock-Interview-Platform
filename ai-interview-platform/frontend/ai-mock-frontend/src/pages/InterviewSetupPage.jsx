import { useState, useEffect, useCallback, useMemo } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import SetupStepper from '../components/interview/SetupStepper'
import InterviewTypeSelector from '../components/interview/InterviewTypeSelector'
import RoleSelector from '../components/interview/RoleSelector'
import DifficultySelector from '../components/interview/DifficultySelector'
import ResumePicker from '../components/interview/ResumePicker'
import JobDescriptionPicker from '../components/interview/JobDescriptionPicker'
import MatchReportPicker from '../components/interview/MatchReportPicker'
import QuestionCountSlider from '../components/interview/QuestionCountSlider'
import MockStartAvailabilityCard from '../components/interview/MockStartAvailabilityCard'
import InterviewReviewSummary from '../components/interview/InterviewReviewSummary'
import WhatToExpectCard from '../components/interview/WhatToExpectCard'
import ReadyToStartCard from '../components/interview/ReadyToStartCard'

import { getAllResumes } from '../services/resumeService'
import { getAllJobDescriptions } from '../services/jobService'
import { getAllMatches, createMatch } from '../services/matchService'
import { fetchCurrentUser } from '../services/dashboardService'
import { startInterview, fetchMockUsage, abandonActiveInterviews } from '../services/interviewService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function InterviewSetupPage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [resumes, setResumes] = useState([])
  const [jobs, setJobs] = useState([])
  const [matches, setMatches] = useState([])
  const [usage, setUsage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState(null)

  const [currentStep, setCurrentStep] = useState(1)
  const [maxAccessibleStep, setMaxAccessibleStep] = useState(1)

  const [formState, setFormState] = useState({
    interviewType: 'TECHNICAL',
    role: 'Backend Developer',
    difficulty: 'MEDIUM',
    resumeId: '',
    jobDescriptionId: '',
    matchReportId: '',
    questionCount: 10,
  })

  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [startError, setStartError] = useState(null)
  const [stepError, setStepError] = useState(null)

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
      const [userData, resumesData, jobsData, matchesData, usageData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getAllResumes().catch(() => []),
        getAllJobDescriptions().catch(() => []),
        getAllMatches().catch(() => []),
        fetchMockUsage().catch(() => null),
      ])

      setUser(userData)
      setResumes(resumesData)
      setJobs(jobsData)
      setMatches(matchesData)
      setUsage(usageData)

      setFormState((prev) => {
        let initialResumeId = prev.resumeId
        let initialJobId = prev.jobDescriptionId
        let initialMatchId = prev.matchReportId
        let initialRole = prev.role

        if (matchesData.length > 0 && !initialMatchId) {
          const firstMatch = matchesData[0]
          initialMatchId = String(firstMatch.id)
          initialResumeId = String(firstMatch.resumeId)
          initialJobId = String(firstMatch.jobDescriptionId)
          if (firstMatch.jobTitle) {
            initialRole = firstMatch.jobTitle
          }
        } else {
          if (resumesData.length > 0 && !initialResumeId) {
            initialResumeId = String(resumesData[0].id)
          }
          if (jobsData.length > 0 && !initialJobId) {
            initialJobId = String(jobsData[0].id)
            if (jobsData[0].title) {
              initialRole = jobsData[0].title
            }
          }
        }

        return {
          ...prev,
          resumeId: initialResumeId,
          jobDescriptionId: initialJobId,
          matchReportId: initialMatchId,
          role: initialRole,
        }
      })
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setPageError('Failed to load mock interview resources. Please check connection.')
    } finally {
      setLoading(false)
    }
  }, [onNavigate])

  useEffect(() => {
    loadData()
  }, [loadData])

  const selectedJob = useMemo(() => {
    return jobs.find((j) => String(j.id) === String(formState.jobDescriptionId))
  }, [jobs, formState.jobDescriptionId])

  const matchingPairReport = useMemo(() => {
    if (!formState.resumeId || !formState.jobDescriptionId) return null
    return matches.find(
      (m) =>
        String(m.resumeId) === String(formState.resumeId) &&
        String(m.jobDescriptionId) === String(formState.jobDescriptionId)
    )
  }, [matches, formState.resumeId, formState.jobDescriptionId])

  useEffect(() => {
    if (matchingPairReport && (!formState.matchReportId || String(formState.matchReportId) !== String(matchingPairReport.id))) {
      setFormState((prev) => ({
        ...prev,
        matchReportId: String(matchingPairReport.id),
      }))
    }
  }, [matchingPairReport, formState.matchReportId])

  const handleSelectReport = (report) => {
    if (!report) {
      setFormState((prev) => ({
        ...prev,
        matchReportId: '',
      }))
      return
    }
    setFormState((prev) => ({
      ...prev,
      matchReportId: String(report.id),
      resumeId: String(report.resumeId),
      jobDescriptionId: String(report.jobDescriptionId),
      role: report.jobTitle || prev.role,
    }))
  }

  const handleSelectResume = (resumeId) => {
    setFormState((prev) => {
      const pair = prev.jobDescriptionId
        ? matches.find(
            (m) => String(m.resumeId) === String(resumeId) && String(m.jobDescriptionId) === String(prev.jobDescriptionId)
          )
        : null
      return {
        ...prev,
        resumeId: String(resumeId),
        matchReportId: pair ? String(pair.id) : '',
      }
    })
  }

  const handleSelectJob = (jobId) => {
    const job = jobs.find((j) => String(j.id) === String(jobId))
    setFormState((prev) => {
      const pair = jobId && prev.resumeId
        ? matches.find(
            (m) => String(m.resumeId) === String(prev.resumeId) && String(m.jobDescriptionId) === String(jobId)
          )
        : null
      return {
        ...prev,
        jobDescriptionId: jobId ? String(jobId) : '',
        matchReportId: pair ? String(pair.id) : '',
        role: job?.title || prev.role,
      }
    })
  }

  const handleGenerateReportInline = async () => {
    if (!formState.resumeId || !formState.jobDescriptionId) {
      setStepError('Select both a resume and job description to generate a match report.')
      return
    }

    setIsGeneratingReport(true)
    setStepError(null)

    try {
      const newReport = await createMatch({
        resumeId: formState.resumeId,
        jobDescriptionId: formState.jobDescriptionId,
      })

      if (newReport?.id) {
        setMatches((prev) => [newReport, ...prev])
        setFormState((prev) => ({
          ...prev,
          matchReportId: String(newReport.id),
        }))
      }
    } catch (err) {
      setStepError(err.message || 'Failed to generate match report. Please try again.')
    } finally {
      setIsGeneratingReport(false)
    }
  }

  const validateStep = (stepNumber) => {
    setStepError(null)

    if (stepNumber === 1) {
      if (!formState.role || !formState.role.trim()) {
        setStepError('Please enter or select a target role.')
        return false
      }
      if (!formState.interviewType) {
        setStepError('Please select an interview type.')
        return false
      }
      if (!formState.difficulty) {
        setStepError('Please select a difficulty level.')
        return false
      }
      return true
    }

    if (stepNumber === 2) {
      if (!formState.resumeId) {
        setStepError('Please select an analyzed resume.')
        return false
      }
      return true
    }

    if (stepNumber === 3) {
      if (!formState.questionCount || formState.questionCount < 5 || formState.questionCount > 20) {
        setStepError('Question count must be between 5 and 20.')
        return false
      }
      return true
    }

    return true
  }

  const handleNextStep = (targetStep) => {
    if (validateStep(currentStep)) {
      setStepError(null)
      setCurrentStep(targetStep)
      setMaxAccessibleStep((prev) => Math.max(prev, targetStep))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleStepJump = (targetStep) => {
    if (targetStep < currentStep) {
      setStepError(null)
      setCurrentStep(targetStep)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (validateStep(currentStep)) {
      setStepError(null)
      setCurrentStep(targetStep)
      setMaxAccessibleStep((prev) => Math.max(prev, targetStep))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleStartInterview = async () => {
    setStartError(null)

    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setStartError('Please ensure all required configuration steps are completed.')
      return
    }

    const isPersonalKey = usage?.mode === 'PERSONAL_KEY' || (usage?.unlimited && usage?.mode === 'PERSONAL_KEY')
    const isPrivileged = usage?.unlimited && !isPersonalKey
    const remainingStarts = usage?.remaining !== undefined ? usage.remaining : (usage?.limit || 2) - (usage?.used || 0)

    if (!isPersonalKey && !isPrivileged && remainingStarts <= 0) {
      setStartError('You have reached your daily mock interview limit. Upgrade to a personal Gemini key for unlimited starts.')
      return
    }

    setIsStarting(true)

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const prime = new SpeechSynthesisUtterance(' ')
        prime.volume = 0.01
        window.speechSynthesis.speak(prime)
      } catch {}
    }

    try {
      const freshUsage = await fetchMockUsage().catch(() => null)
      if (freshUsage) {
        setUsage(freshUsage)
        const freshRemaining = freshUsage.remaining !== undefined ? freshUsage.remaining : (freshUsage.limit || 2) - (freshUsage.used || 0)
        if (!freshUsage.unlimited && freshRemaining <= 0) {
          throw new Error('Daily mock limit reached. Please configure your personal Gemini key.')
        }
      }

      const response = await startInterview({
        resumeId: formState.resumeId,
        jobDescriptionId: formState.jobDescriptionId,
        matchReportId: formState.matchReportId,
        role: formState.role,
        difficulty: formState.difficulty,
        interviewType: formState.interviewType,
        questionCount: formState.questionCount,
      })

      if (response?.sessionId) {
        if (onNavigate) {
          onNavigate(`/interviews/${response.sessionId}`, { session: response })
        } else {
          window.history.pushState({ session: response }, '', `/interviews/${response.sessionId}`)
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      } else {
        throw new Error('Interview initialized, but no session ID was returned.')
      }
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }

      if (err.status === 429) {
        const fresh = await fetchMockUsage().catch(() => null)
        if (fresh) setUsage(fresh)
        setStartError('Mock interview limit reached for rolling 24-hour window. Configure your personal Gemini API key in settings for unlimited mock sessions.')
        return
      }

      setStartError(err.message || 'Failed to start mock interview session. Please try again.')
    } finally {
      setIsStarting(false)
    }
  }

  const isQuotaExceeded =
    usage &&
    !usage.unlimited &&
    usage.mode !== 'PERSONAL_KEY' &&
    (usage.remaining !== undefined ? usage.remaining : (usage.limit || 2) - (usage.used || 0)) <= 0

  return (
    <AuthenticatedLayout
      currentPath="/interviews/new"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {currentStep === 4 ? (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-violet-900 mb-2 cursor-pointer transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  <span>Back to Setup</span>
                </button>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Review Your Interview Configuration
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  Here's a summary of your mock interview settings.
                </p>
              </>
            ) : (
              <>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Set Up Your Mock Interview
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  Customize your interview experience.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/90 shadow-xs">
          <SetupStepper
            currentStep={currentStep}
            onSelectStep={handleStepJump}
            maxAccessibleStep={maxAccessibleStep}
          />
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

        {stepError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{stepError}</span>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Interview Type &amp; Role
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select your interview category, position, and target evaluation difficulty.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
                <InterviewTypeSelector
                  value={formState.interviewType}
                  onChange={(val) => setFormState((prev) => ({ ...prev, interviewType: val }))}
                />

                <RoleSelector
                  value={formState.role}
                  onChange={(val) => setFormState((prev) => ({ ...prev, role: val }))}
                  suggestedRole={selectedJob?.title}
                />

                <DifficultySelector
                  value={formState.difficulty}
                  onChange={(val) => setFormState((prev) => ({ ...prev, difficulty: val }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleNextStep(2)}
                className="py-3 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 cursor-pointer flex items-center gap-2 transition-all active:scale-[0.99]"
              >
                <span>Continue to Documents</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Select Your Documents
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Your interview questions will be dynamically personalized based on your resume and optional target job.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
                <ResumePicker
                  resumes={resumes}
                  selectedResumeId={formState.resumeId}
                  onSelectResume={handleSelectResume}
                  loading={loading}
                  onNavigate={onNavigate}
                />

                <JobDescriptionPicker
                  jobs={jobs}
                  selectedJobId={formState.jobDescriptionId}
                  onSelectJob={handleSelectJob}
                  loading={loading}
                  onNavigate={onNavigate}
                />
              </div>

              <div className="pt-4 border-t border-slate-100 mt-6">
                <MatchReportPicker
                  matchReports={matches}
                  selectedMatchId={formState.matchReportId}
                  selectedResumeId={formState.resumeId}
                  selectedJobId={formState.jobDescriptionId}
                  onSelectReport={handleSelectReport}
                  onGenerateReport={handleGenerateReportInline}
                  isGeneratingReport={isGeneratingReport}
                  loading={loading}
                  onNavigate={onNavigate}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="py-3 px-5 rounded-2xl text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all"
              >
                &larr; Back to Role
              </button>

              <button
                type="button"
                onClick={() => handleNextStep(3)}
                className="py-3 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 cursor-pointer flex items-center gap-2 transition-all active:scale-[0.99]"
              >
                <span>Continue to Preferences</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Interview Configuration
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Adjust the question depth and review your platform mock availability.
                  </p>
                </div>
              </div>

              <div className="pt-6 space-y-6">
                <QuestionCountSlider
                  value={formState.questionCount}
                  onChange={(val) => setFormState((prev) => ({ ...prev, questionCount: val }))}
                  min={5}
                  max={20}
                />

                <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-violet-900 uppercase tracking-wider block">
                      Target Focus: {formState.interviewType}
                    </span>
                    <span className="text-xs text-violet-700 mt-0.5 block">
                      Adaptive questions generated from {formState.role} specifications and identified gap skills.
                    </span>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-white text-violet-700 shadow-2xs border border-violet-200">
                    {formState.difficulty}
                  </span>
                </div>
              </div>
            </div>

            <MockStartAvailabilityCard
              usage={usage}
              onNavigate={onNavigate}
            />

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="py-3 px-5 rounded-2xl text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all"
              >
                &larr; Back to Documents
              </button>

              <button
                type="button"
                onClick={() => handleNextStep(4)}
                className="py-3 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 cursor-pointer flex items-center gap-2 transition-all active:scale-[0.99]"
              >
                <span>Continue to Review</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {startError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-3">
                <svg className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <div className="flex-1">
                  <p className="font-bold">Unable to start mock interview</p>
                  <p className="mt-0.5 text-rose-600 leading-relaxed">{startError}</p>
                  {startError.toLowerCase().includes('already in progress') && (
                    <button
                      type="button"
                      disabled={isStarting}
                      onClick={async () => {
                        setStartError(null)
                        setIsStarting(true)
                        try {
                          await abandonActiveInterviews()
                          await handleStartInterview()
                        } catch (e) {
                          setStartError(e.message || 'Failed to discard session.')
                        } finally {
                          setIsStarting(false)
                        }
                      }}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
                    >
                      <span>Discard Active Session & Start Now</span>
                      <span>&rarr;</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-6">
                <InterviewReviewSummary
                  formState={formState}
                  resumes={resumes}
                  jobs={jobs}
                  matchReports={matches}
                  onNavigate={onNavigate}
                />

                <WhatToExpectCard />
              </div>

              <div className="lg:col-span-5 space-y-6">
                <MockStartAvailabilityCard
                  usage={usage}
                  onNavigate={onNavigate}
                  compact
                />

                <ReadyToStartCard
                  onStart={handleStartInterview}
                  isStarting={isStarting}
                  disabled={isQuotaExceeded}
                  disabledReason={
                    isQuotaExceeded
                      ? 'You have reached your 24-hour mock interview limit.'
                      : null
                  }
                  onNavigate={onNavigate}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthenticatedLayout>
  )
}
