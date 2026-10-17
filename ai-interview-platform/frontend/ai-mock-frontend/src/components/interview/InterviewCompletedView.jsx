export default function InterviewCompletedView({
  session,
  elapsedSeconds = 0,
  onNavigate,
}) {
  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60)
    const secs = totalSecs % 60
    if (mins >= 60) {
      const hrs = Math.floor(mins / 60)
      const remMins = mins % 60
      return `${hrs}h ${remMins}m ${secs}s`
    }
    return `${mins}m ${secs}s`
  }

  const questionCount = session?.questionCount || 5
  const role = session?.role || 'Technical Interview'
  const difficulty = session?.difficulty || 'MEDIUM'

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm max-w-2xl mx-auto text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
      <div className="w-20 h-20 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-500/10">
        <svg
          className="w-10 h-10 stroke-[2.5]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
          Session Completed
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Interview Completed!
        </h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          Great job! All configured questions have been answered. Your responses are ready for comprehensive analysis and scoring.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-left">
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Questions
          </span>
          <span className="text-base font-extrabold text-slate-900 block mt-1">
            {questionCount} of {questionCount}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Duration
          </span>
          <span className="text-base font-extrabold text-slate-900 font-mono block mt-1">
            {formatTimer(elapsedSeconds)}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Role
          </span>
          <span className="text-sm font-extrabold text-slate-900 truncate block mt-1">
            {role}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Difficulty
          </span>
          <span className="text-sm font-extrabold text-slate-900 block mt-1">
            {difficulty}
          </span>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-violet-50/70 border border-violet-100 text-left flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-violet-100 text-[#6545FF] flex items-center justify-center shrink-0 mt-0.5">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </div>
        <p className="text-xs text-violet-900 leading-relaxed font-medium">
          Your answers are being evaluated asynchronously by our AI scoring engine. You can inspect your detailed rubric performance, strengths, weaknesses, and recommendations directly in your report.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
        <button
          type="button"
          onClick={() => {
            if (onNavigate) {
              onNavigate(`/interviews/${session.id}/report`)
            } else {
              window.history.pushState({}, '', `/interviews/${session.id}/report`)
              window.dispatchEvent(new PopStateEvent('popstate'))
            }
          }}
          className="w-full sm:w-auto py-3.5 px-7 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <span>View Interview Report</span>
          <span className="text-base">&rarr;</span>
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
          className="w-full sm:w-auto py-3.5 px-6 rounded-2xl text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  )
}
