import { useState, useEffect } from 'react'

export default function InterviewCompletedView({
  session,
  elapsedSeconds = 0,
  onNavigate,
  user,
  onRefreshStatus,
}) {
  const [currentStepIndex, setCurrentStepIndex] = useState(1)

  useEffect(() => {
    if (currentStepIndex >= 4) return

    const timer = setTimeout(() => {
      setCurrentStepIndex((prev) => prev + 1)
    }, 1500)

    return () => clearTimeout(timer)
  }, [currentStepIndex])

  const isEvaluationComplete = currentStepIndex >= 4

  const totalSeconds =
    elapsedSeconds > 0
      ? elapsedSeconds
      : session?.startedAt && session?.completedAt
      ? Math.max(
          0,
          Math.floor(
            (new Date(session.completedAt).getTime() -
              new Date(session.startedAt).getTime()) /
              1000
          )
        )
      : 0

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60)
    const secs = totalSecs % 60
    return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`
  }

  const getFirstName = () => {
    if (user?.name?.trim()) {
      return user.name.trim().split(' ')[0]
    }
    if (user?.email?.trim()) {
      return user.email.trim().split('@')[0]
    }
    return 'Parth'
  }

  const getInitials = () => {
    if (user?.name?.trim()) {
      const parts = user.name.trim().split(' ').filter(Boolean)
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      }
      return parts[0].slice(0, 2).toUpperCase()
    }
    if (user?.email?.trim()) {
      return user.email.slice(0, 2).toUpperCase()
    }
    return 'PS'
  }

  const questionCount = session?.questionCount || 5
  const role = session?.role || 'Frontend Developer'
  const rawDifficulty = session?.difficulty || 'Medium'
  const difficulty =
    rawDifficulty.charAt(0).toUpperCase() + rawDifficulty.slice(1).toLowerCase()

  const steps = [
    'Interview completed',
    'Evaluating your answers',
    'Generating insights',
    'Preparing recommendations',
  ]

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Interview Completed
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Your answers are submitted. Your personalized report is being prepared.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="w-10 h-10 rounded-full bg-violet-600 text-white font-bold text-sm flex items-center justify-center shadow-xs shrink-0">
            {getInitials()}
          </div>
          <div className="text-left">
            <div className="text-sm font-bold text-slate-900 leading-tight">
              {user?.name || 'Parth Shah'}
            </div>
            <div className="text-xs text-slate-500 leading-tight">
              {user?.email || 'theparthshah2005@gmail.com'}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs text-center space-y-7">
        <div className="flex flex-col items-center">
          <div className="w-full max-w-lg flex justify-center">
            <img
              src="/Session Completed Celebration.png"
              alt="Session Completed"
              className="w-full max-h-48 sm:max-h-56 object-contain"
            />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            Great job, {getFirstName()}!
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed mt-2 font-normal">
            You&apos;ve successfully completed your mock interview. All configured questions have been answered. Your responses are now ready for comprehensive analysis and scoring.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
          <div className="p-4 sm:p-4.5 rounded-2xl border border-slate-200/70 bg-white flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-400 block">Questions</span>
              <span className="text-base sm:text-lg font-black text-slate-900 block leading-tight mt-0.5">
                {questionCount} of {questionCount}
              </span>
              <span className="text-xs text-slate-400 font-medium block mt-0.5">All questions answered</span>
            </div>
          </div>

          <div className="p-4 sm:p-4.5 rounded-2xl border border-slate-200/70 bg-white flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-400 block">Duration</span>
              <span className="text-base sm:text-lg font-black text-slate-900 block leading-tight mt-0.5">
                {formatTimer(totalSeconds)}
              </span>
              <span className="text-xs text-slate-400 font-medium block mt-0.5">Total interview time</span>
            </div>
          </div>

          <div className="p-4 sm:p-4.5 rounded-2xl border border-slate-200/70 bg-white flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-400 block">Role / Position</span>
              <span className="text-base sm:text-lg font-black text-slate-900 block leading-tight truncate mt-0.5" title={role}>
                {role}
              </span>
              <span className="text-xs text-slate-400 font-medium block mt-0.5">Interview role</span>
            </div>
          </div>

          <div className="p-4 sm:p-4.5 rounded-2xl border border-slate-200/70 bg-white flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-400 block">Difficulty Level</span>
              <span className="text-base sm:text-lg font-black text-slate-900 block leading-tight mt-0.5">
                {difficulty}
              </span>
              <span className="text-xs text-slate-400 font-medium block mt-0.5">Interview difficulty</span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 rounded-2xl bg-[#F8F9FE] border border-violet-100/90 text-left flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0 max-w-xl">
            <div className="w-12 h-12 rounded-2xl bg-violet-100/80 text-[#5B4DFB] flex items-center justify-center shrink-0 mt-0.5">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2L12 2Z" />
                <path d="M19 16L19.9 19.1L23 20L19.9 20.9L19 24L18.1 20.9L15 20L18.1 19.1L19 16Z" />
                <path d="M5 2L5.6 4.4L8 5L5.6 5.6L5 8L4.4 5.6L2 5L4.4 4.4L5 2Z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isEvaluationComplete ? 'AI evaluation complete' : 'AI evaluation in progress'}
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal mt-1">
                {isEvaluationComplete
                  ? 'All questions have been evaluated. Your detailed performance, strengths, weaknesses, and personalized recommendations are now ready.'
                  : 'Your answers are being evaluated asynchronously by our AI scoring engine. You can inspect your detailed performance, strengths, weaknesses, and personalized recommendations directly in your report.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 shrink-0 pl-1 md:pl-0 border-t md:border-t-0 pt-3 md:pt-0 border-violet-100/60">
            {!isEvaluationComplete && (
              <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                <div className="w-10 h-10 rounded-full border-3 border-slate-200 border-t-violet-600 animate-spin" />
              </div>
            )}

            <div className="space-y-1.5 text-xs">
              {steps.map((step, idx) => {
                const isCompletedStep = idx < currentStepIndex
                const isActiveStep = idx === currentStepIndex

                return (
                  <div
                    key={step}
                    className={`flex items-center gap-2 transition-colors duration-200 ${
                      isActiveStep
                        ? 'text-violet-700 font-bold'
                        : isCompletedStep
                        ? 'text-slate-700 font-medium'
                        : 'text-slate-400 font-normal'
                    }`}
                  >
                    {isCompletedStep ? (
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    ) : isActiveStep ? (
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-violet-600 flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-violet-600" />
                      </div>
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                    )}
                    <span>{step}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
          <button
            type="button"
            disabled={!isEvaluationComplete}
            onClick={() => {
              if (!isEvaluationComplete) return
              if (onNavigate) {
                onNavigate(`/interviews/${session.id}/report`)
              } else {
                window.history.pushState({}, '', `/interviews/${session.id}/report`)
                window.dispatchEvent(new PopStateEvent('popstate'))
              }
            }}
            className={`w-full sm:w-auto py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-white bg-[#5B4DFB] transition-all flex items-center justify-center gap-2 ${
              !isEvaluationComplete
                ? 'opacity-40 cursor-not-allowed select-none'
                : 'hover:bg-[#4E3FE3] shadow-sm shadow-indigo-500/20 active:scale-[0.98] cursor-pointer'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span>View Interview Report</span>
            <span>&rarr;</span>
          </button>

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
            className="w-full sm:w-auto py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 bg-white border border-slate-200/90 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Return to Dashboard</span>
          </button>
        </div>

        <div className="p-3.5 px-4 rounded-2xl bg-[#F0F5FF] border border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 text-left">
          <div className="flex items-center gap-2.5">
            <svg className="w-4 h-4 text-blue-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span className="font-normal">
              {isEvaluationComplete
                ? 'Evaluation complete! You can now view your comprehensive interview report and performance scores.'
                : 'Some evaluation results may still be processing. The report will update automatically as soon as all scores are ready.'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onRefreshStatus) {
                onRefreshStatus()
              } else if (onNavigate) {
                onNavigate(`/interviews/${session.id}/report`)
              }
            }}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[#5B4DFB] hover:bg-slate-50 font-bold shrink-0 flex items-center gap-1.5 text-xs shadow-2xs cursor-pointer transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
            <span>Refresh Status</span>
          </button>
        </div>
      </div>
    </div>
  )
}
