export default function RecentActivity({ activities = [], isLoading = false, onNavigate }) {
  const getRelativeTime = (dateInput) => {
    if (!dateInput) return ''
    try {
      const date = new Date(dateInput)
      if (isNaN(date.getTime())) return ''
      const now = new Date()
      const diffMs = now - date
      const diffSec = Math.floor(diffMs / 1000)
      if (diffSec < 60) return 'Just now'
      const diffMin = Math.floor(diffSec / 60)
      if (diffMin < 60) return `${diffMin}m ago`
      const diffHour = Math.floor(diffMin / 60)
      if (diffHour < 24) return `${diffHour}h ago`
      const diffDay = Math.floor(diffHour / 24)
      if (diffDay === 1) return 'Yesterday'
      if (diffDay < 7) return `${diffDay} days ago`
      const diffWeek = Math.floor(diffDay / 7)
      if (diffWeek < 4) return `${diffWeek} ${diffWeek === 1 ? 'week' : 'weeks'} ago`
      const diffMonth = Math.floor(diffDay / 30)
      return `${diffMonth} ${diffMonth === 1 ? 'month' : 'months'} ago`
    } catch {
      return ''
    }
  }

  const renderIcon = (type) => {
    if (type === 'resume') {
      return (
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        </div>
      )
    }

    if (type === 'defense') {
      return (
        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        </div>
      )
    }

    if (type === 'practice') {
      return (
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" />
          </svg>
        </div>
      )
    }

    return (
      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <path d="M8 9h8" />
          <path d="M8 13h6" />
        </svg>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          Recent Activity
        </h2>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {isLoading ? (
          <div className="space-y-4 py-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3.5 animate-pulse">
                <div className="w-10 h-10 rounded-xl bg-slate-100 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 bg-slate-200 rounded w-48" />
                  <div className="h-3 bg-slate-100 rounded w-28" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 px-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 14 14" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">
              No recent activity yet
            </p>
            <p className="text-xs text-slate-400 max-w-xs mx-auto mb-4">
              Complete your first mock interview or upload a resume to see your timeline here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/interviews/new')}
              className="text-xs font-semibold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
            >
              Start an interview &rarr;
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activities.map((item, idx) => (
              <div key={item.id || idx} className="py-3 sm:py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group">
                <div className="flex items-center gap-3.5 min-w-0">
                  {renderIcon(item.type)}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {item.title}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <span className={`inline-flex items-center gap-1 font-medium ${
                        item.status === 'ABANDONED'
                          ? 'text-slate-500'
                          : item.status === 'IN_PROGRESS'
                          ? 'text-blue-600'
                          : 'text-emerald-600'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          item.status === 'ABANDONED'
                            ? 'bg-slate-400'
                            : item.status === 'IN_PROGRESS'
                            ? 'bg-blue-500'
                            : 'bg-emerald-500'
                        }`} />
                        {item.status || 'Completed'}
                      </span>
                      {item.score && (
                        <>
                          <span className="text-slate-300">&bull;</span>
                          <span className="font-semibold text-slate-700">
                            Score: {item.score}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-400 shrink-0 text-right">
                  {getRelativeTime(item.date)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
