export default function MockInterviewUsageCard({ config, usage }) {
  const isPersonalKey = config?.mode === 'PERSONAL_KEY' && config?.keyValidated

  const limit = usage?.limit || 2
  const used = usage?.used !== undefined ? usage.used : 0
  const remaining = usage?.remaining !== undefined ? usage.remaining : Math.max(0, limit - used)
  const percentUsed = Math.min(100, Math.round((used / limit) * 100))

  const formatResetTime = (nextAvailableAt) => {
    if (!nextAvailableAt) return null
    try {
      const target = new Date(nextAvailableAt).getTime()
      const now = Date.now()
      const diff = target - now
      if (diff <= 0) return null
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      if (hours > 0) {
        return `${hours}h ${minutes}m`
      }
      return `${minutes}m`
    } catch {
      return null
    }
  }

  const resetTimeStr = formatResetTime(usage?.nextAvailableAt)

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Mock Interview Usage
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Track your current usage and applicable limits.
        </p>
      </div>

      {isPersonalKey ? (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <svg className="w-6 h-6 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M18.178 8c5.096 0 5.096 8 0 8-2.688 0-4.425-2.688-6.178-5.312C10.253 8 8.516 8 5.822 8c-5.096 0-5.096 8 0 8 2.694 0 4.431-2.688 6.178-5.312C13.747 8 15.484 8 18.178 8z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  Using Personal Key
                </span>
                <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  BYOK Active
                </span>
              </div>
              <h4 className="text-base font-bold text-slate-900 mt-0.5">
                Unlimited mock interviews
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Mock-start limit does not apply when using your own key. Google may impose its own rate limits and usage billing.
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/60 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center shrink-0 shadow-xs">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold text-slate-700">
                  Default Key Limit (if no personal key)
                </span>
                <span className="text-xs font-bold text-slate-900">
                  {used} of {limit} used
                </span>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mb-2">
                <div
                  className="h-full bg-slate-400 rounded-full transition-all duration-500"
                  style={{ width: `${percentUsed}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{remaining} remaining</span>
                {resetTimeStr && <span>Resets in {resetTimeStr}</span>}
              </div>
            </div>
          </div>
        </div>
      ) : usage?.unlimited ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <svg className="w-6 h-6 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M18.178 8c5.096 0 5.096 8 0 8-2.688 0-4.425-2.688-6.178-5.312C10.253 8 8.516 8 5.822 8c-5.096 0-5.096 8 0 8 2.694 0 4.431-2.688 6.178-5.312C13.747 8 15.484 8 18.178 8z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Privileged Account
              </span>
              <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Unlimited
              </span>
            </div>
            <h4 className="text-base font-bold text-slate-900 mt-0.5">
              Unlimited mock starts
            </h4>
            <p className="text-xs text-slate-600 mt-1">
              Your account has unrestricted access to start mock interviews under the platform default key.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/60 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-violet-600 flex items-center justify-center shrink-0 shadow-xs">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-slate-700">
                Default Key Limit
              </span>
              <span className="text-xs font-bold text-slate-900">
                {used} of {limit} used
              </span>
            </div>

            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  remaining === 0 ? 'bg-amber-500' : 'bg-gradient-to-r from-violet-600 to-indigo-600'
                }`}
                style={{ width: `${percentUsed}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{remaining} remaining</span>
              {resetTimeStr && <span>Resets in {resetTimeStr}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
