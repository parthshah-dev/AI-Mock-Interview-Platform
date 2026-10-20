export default function DimensionPerformanceCard({ scoreBreakdown, isLoading = false }) {
  const dimensions = [
    {
      key: 'technicalAccuracy',
      label: 'Technical Accuracy',
      score: scoreBreakdown?.technicalAccuracy != null ? scoreBreakdown.technicalAccuracy / 10 : null,
      iconColor: 'bg-indigo-50 text-indigo-600',
      barGradient: 'from-indigo-500 to-indigo-600',
      icon: (
        <svg className="w-4 h-4 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      ),
    },
    {
      key: 'completeness',
      label: 'Completeness',
      score: scoreBreakdown?.completeness != null ? scoreBreakdown.completeness / 10 : null,
      iconColor: 'bg-sky-50 text-sky-600',
      barGradient: 'from-sky-500 to-blue-600',
      icon: (
        <svg className="w-4 h-4 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
    },
    {
      key: 'communication',
      label: 'Communication',
      score: scoreBreakdown?.communication != null ? scoreBreakdown.communication / 10 : null,
      iconColor: 'bg-amber-50 text-amber-600',
      barGradient: 'from-amber-500 to-orange-500',
      icon: (
        <svg className="w-4 h-4 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      key: 'relevance',
      label: 'Relevance',
      score: scoreBreakdown?.relevance != null ? scoreBreakdown.relevance / 10 : null,
      iconColor: 'bg-emerald-50 text-emerald-600',
      barGradient: 'from-emerald-500 to-teal-600',
      icon: (
        <svg className="w-4 h-4 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
    },
  ]

  const hasAnyScore = dimensions.some((d) => d.score != null)

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs h-full flex flex-col justify-between">
      <div className="flex items-center gap-1.5 mb-4">
        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
          Performance by Dimension
        </h3>
        <span className="text-xs text-slate-400 cursor-help" title="Evaluation breakdown across technical, communication, completeness, and relevance rubrics">
          <svg className="w-4 h-4 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-4 py-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-slate-100 rounded w-1/3" />
                <div className="h-3 bg-slate-100 rounded-full w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : !hasAnyScore ? (
        <div className="py-6 text-center my-auto">
          <p className="text-xs font-semibold text-slate-600 mb-1">
            No dimension evaluations available
          </p>
          <p className="text-[11px] text-slate-400">
            Scores for technical accuracy, completeness, communication, and relevance will appear once answers are evaluated.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5 flex-1 flex flex-col justify-around">
          {dimensions.map((dim) => {
            const val = dim.score != null ? Math.min(10, Math.max(0, dim.score)) : 0
            const pct = (val / 10) * 100

            return (
              <div key={dim.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg ${dim.iconColor} flex items-center justify-center shrink-0`}>
                      {dim.icon}
                    </div>
                    <span className="text-slate-700 font-semibold">{dim.label}</span>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900">
                    {dim.score != null ? dim.score.toFixed(1) : '-'}
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${dim.barGradient} transition-all duration-700 ease-out`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
