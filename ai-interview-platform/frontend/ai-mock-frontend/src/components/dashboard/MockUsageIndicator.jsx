export default function MockUsageIndicator({ usage, isLoading, onNavigate }) {
  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-6 animate-pulse">
        <div className="h-4 w-48 bg-slate-200 rounded mb-2" />
        <div className="h-2 w-full bg-slate-100 rounded" />
      </div>
    )
  }

  if (!usage) {
    return null
  }

  const formatNextAvailable = (isoString) => {
    if (!isoString) return ''
    try {
      const date = new Date(isoString)
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  if (usage.mode === 'PERSONAL_KEY' || (usage.unlimited && usage.mode === 'PERSONAL_KEY')) {
    return (
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50/50 border border-emerald-200/60 rounded-2xl p-3.5 sm:p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Personal Gemini Key Active
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                BYOK Mode
              </span>
            </div>
            <p className="text-xs text-emerald-700">
              Unlimited platform mock starts. Subject to Google AI Studio rate limits and billing.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate && onNavigate('/settings/ai-provider')}
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 shadow-xs cursor-pointer shrink-0 transition-all hover:bg-emerald-50"
        >
          Manage Key &rarr;
        </button>
      </div>
    )
  }

  if (usage.unlimited) {
    return (
      <div className="bg-gradient-to-r from-violet-50 to-indigo-50/50 border border-violet-200/60 rounded-2xl p-3.5 sm:p-4 mb-6 flex items-center gap-3 shadow-xs">
        <div className="w-8 h-8 rounded-lg bg-violet-500/10 text-violet-600 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-violet-900 uppercase tracking-wider">
              Unlimited Mock Starts
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-100 text-violet-700">
              Privileged Account
            </span>
          </div>
          <p className="text-xs text-violet-700">
            You have unrestricted access to start mock interviews and project defense sessions.
          </p>
        </div>
      </div>
    )
  }

  const limit = usage.limit || 2
  const used = usage.used || 0
  const remaining = usage.remaining !== undefined ? usage.remaining : Math.max(0, limit - used)
  const percentUsed = Math.min(100, Math.round((used / limit) * 100))
  const nextTimeStr = formatNextAvailable(usage.nextAvailableAt)

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Daily Mock Quota
          </span>
          <span className="text-xs text-slate-500 font-medium">
            ({used} of {limit} used in rolling {usage.windowHours || 24}h)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {remaining > 0 ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200">
              {remaining} start{remaining === 1 ? '' : 's'} available
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              Limit reached {nextTimeStr ? `· Resets ~${nextTimeStr}` : ''}
            </span>
          )}
        </div>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 rounded-full ${
            remaining === 0 ? 'bg-amber-500' : 'bg-gradient-to-r from-violet-600 to-indigo-600'
          }`}
          style={{ width: `${percentUsed}%` }}
        />
      </div>
    </div>
  )
}
