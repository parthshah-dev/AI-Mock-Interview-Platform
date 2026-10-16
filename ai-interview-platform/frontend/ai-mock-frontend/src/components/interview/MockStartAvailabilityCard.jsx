export default function MockStartAvailabilityCard({
  usage,
  onNavigate,
  compact = false,
}) {
  const formatTimeRemaining = (nextAvailableAt) => {
    if (!nextAvailableAt) return ''
    try {
      const target = new Date(nextAvailableAt).getTime()
      const now = Date.now()
      const diffMs = target - now
      if (diffMs <= 0) return 'Soon'

      const totalMinutes = Math.floor(diffMs / (1000 * 60))
      const hours = Math.floor(totalMinutes / 60)
      const minutes = totalMinutes % 60

      if (hours > 0) {
        return `Resets in ${hours}h ${minutes}m`
      }
      return `Resets in ${minutes}m`
    } catch {
      return ''
    }
  }

  const isPersonalKey = usage?.mode === 'PERSONAL_KEY' || (usage?.unlimited && usage?.mode === 'PERSONAL_KEY')
  const isPrivileged = usage?.unlimited && !isPersonalKey

  const limit = usage?.limit || 2
  const used = usage?.used || 0
  const remaining = usage?.remaining !== undefined ? usage?.remaining : Math.max(0, limit - used)
  const percentUsed = Math.min(100, Math.round((used / limit) * 100))
  const resetText = formatTimeRemaining(usage?.nextAvailableAt)

  if (isPersonalKey) {
    return (
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 text-emerald-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Mock Start Availability
          </h3>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/90 to-teal-50/50 border border-emerald-200/80">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                Personal Gemini Key Active
              </span>
              <span className="text-xs text-emerald-700 font-medium">
                Unlimited platform mock starts
              </span>
            </div>
          </div>
          <p className="text-xs text-emerald-600/90 mt-1">
            Subject to Google AI Studio quota and your personal billing tier.
          </p>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/settings/ai-provider')}
              className="mt-3 text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
            >
              Configure AI Provider &rarr;
            </button>
          )}
        </div>
      </div>
    )
  }

  if (isPrivileged) {
    return (
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 text-violet-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Mock Start Availability
          </h3>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-violet-50/90 to-indigo-50/50 border border-violet-200/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-bold text-violet-900 uppercase tracking-wider block">
                Unlimited Mock Starts
              </span>
              <span className="text-xs text-violet-700 font-medium">
                Privileged Account Tier
              </span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-5 h-5 text-slate-700">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Mock Start Availability
        </h3>
      </div>

      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 2l-2 2m-1-1l-3 3m-1-1l-2 2m-2-2l-2 2m-1-1l-3 3" />
                  <circle cx="7.5" cy="15.5" r="5.5" />
                </svg>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                  Using Default Key
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {compact ? `${used} of ${limit} used` : `You have ${used} of ${limit} mock interviews used.`}
                </span>
              </div>
            </div>

            <div className="w-full bg-slate-200/80 rounded-full h-2 my-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  remaining === 0 ? 'bg-amber-500' : 'bg-gradient-to-r from-violet-600 to-indigo-600'
                }`}
                style={{ width: `${percentUsed}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pt-1">
            <span className={remaining === 0 ? 'text-amber-600' : 'text-slate-600'}>
              {remaining} remaining
            </span>
            {resetText && (
              <span className="text-slate-400 font-normal">
                {resetText}
              </span>
            )}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z" />
                </svg>
              </div>
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                Upgrade to Personal Key
              </span>
            </div>

            <ul className="space-y-1 text-xs text-emerald-800 font-medium ml-1">
              <li className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Unlimited mock interviews</span>
              </li>
              <li className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>No daily limits</span>
              </li>
              <li className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Full access to all features</span>
              </li>
            </ul>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/settings/ai-provider')}
              className="mt-3 w-full py-2 px-3 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-700 hover:bg-emerald-100/50 transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Configure AI Provider</span>
              <span>&rarr;</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
