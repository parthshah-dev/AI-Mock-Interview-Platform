export default function RecentReportsCard({ recentReports = [], onNavigate, onScrollToHistory, isLoading = false }) {
  const getIconAndStyle = (item) => {
    if (item.isPractice) {
      return {
        bg: 'bg-sky-50 text-sky-600',
        icon: (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" />
          </svg>
        ),
      }
    }
    if (item.interviewType === 'PROJECT_DEFENSE') {
      return {
        bg: 'bg-violet-50 text-violet-600',
        icon: (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        ),
      }
    }
    return {
      bg: 'bg-rose-50 text-rose-600',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    }
  }

  const formatReportDate = (d) => {
    if (!d) return 'N/A'
    try {
      const dateObj = new Date(d)
      return dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    } catch {
      return d
    }
  }

  const handleClick = (item) => {
    if (item.isPractice) {
      onNavigate && onNavigate(`/practice/${item.id}`)
    } else if (item.interviewId) {
      onNavigate && onNavigate(`/interviews/${item.interviewId}/report`)
    }
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <svg className="w-4 h-4 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              Recent Interview Reports
            </h3>
          </div>
          {onScrollToHistory && (
            <button
              type="button"
              onClick={onScrollToHistory}
              className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
            >
              View All
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3 py-2 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <div className="w-9 h-9 rounded-xl bg-slate-100 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 bg-slate-100 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                </div>
                <div className="w-12 h-6 bg-slate-100 rounded-full" />
              </div>
            ))}
          </div>
        ) : recentReports.length === 0 ? (
          <div className="py-8 text-center">
            <div className="w-10 h-10 rounded-full bg-slate-50 text-slate-400 mx-auto flex items-center justify-center mb-2">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              </svg>
            </div>
            <p className="text-xs font-semibold text-slate-700 mb-1">
              No recent interview reports
            </p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
              Your completed interview and project defense session reports will be listed here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentReports.slice(0, 5).map((item, idx) => {
              const { bg, icon } = getIconAndStyle(item)
              const title = item.isPractice
                ? (item.topic ? `${item.topic} Practice` : 'Practice Session')
                : (item.projectName || item.role || 'Mock Interview')
              const dateStr = formatReportDate(item.date || item.createdAt)
              const score10 = item.overallScore != null ? (item.overallScore / 10).toFixed(1) : null
              const isPending = item.hasPendingEvaluation || item.evaluationStatus === 'PENDING'

              return (
                <div
                  key={item.interviewId || item.id || idx}
                  onClick={() => handleClick(item)}
                  className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-slate-50 transition-all cursor-pointer group border border-transparent hover:border-slate-100"
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                      {icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-violet-600 transition-colors">
                        {title}
                      </p>
                      <p className="text-[11px] text-slate-400 font-medium truncate">
                        {dateStr}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isPending ? (
                      <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-[11px] font-bold">
                        Pending
                      </span>
                    ) : score10 != null ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-extrabold">
                        {score10}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                        {item.status || '-'}
                      </span>
                    )}

                    <svg className="w-4 h-4 text-slate-400 group-hover:text-violet-600 group-hover:translate-x-0.5 transition-all" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
