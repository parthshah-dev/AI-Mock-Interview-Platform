export default function PendingEvaluationsAlert({ pendingInterviews = 0, pendingEvaluations = 0, onRefresh, isRefreshing = false }) {
  if (pendingInterviews <= 0 && pendingEvaluations <= 0) return null

  return (
    <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
          <svg className="w-5 h-5 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div>
          <h4 className="text-sm font-bold text-amber-900 tracking-tight">
            Answer Evaluations in Progress ({pendingInterviews} {pendingInterviews === 1 ? 'interview' : 'interviews'}{pendingEvaluations > 0 ? `, ${pendingEvaluations} questions` : ''})
          </h4>
          <p className="text-xs text-amber-800/90 mt-0.5 leading-relaxed">
            The asynchronous evaluation engine is processing your interview responses. Scores, dimension breakdowns, and performance insights may be partial until all turns are evaluated.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="self-start sm:self-center px-4 py-2 rounded-xl bg-white text-amber-800 border border-amber-300/80 text-xs font-bold hover:bg-amber-100/60 active:scale-95 transition-all shadow-xs shrink-0 flex items-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <svg
          className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
        </svg>
        <span>{isRefreshing ? 'Refreshing...' : 'Refresh Analytics'}</span>
      </button>
    </div>
  )
}
