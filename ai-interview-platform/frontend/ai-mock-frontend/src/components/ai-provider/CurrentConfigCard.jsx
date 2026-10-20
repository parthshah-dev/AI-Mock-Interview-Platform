export default function CurrentConfigCard({ config, usage }) {
  const isPersonalKey = config?.mode === 'PERSONAL_KEY' && config?.keyValidated

  const formatDateTime = (dateString) => {
    if (!dateString) return null
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return null
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return null
    }
  }

  const activeSince = formatDateTime(config?.activeSince)

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-6">
      <div>
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Current Configuration
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Your active AI provider and key status.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/60">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center shrink-0 shadow-xs">
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C12 7.52 7.52 12 2 12C7.52 12 12 16.48 12 22C12 16.48 16.48 12 22 12C16.48 12 12 7.52 12 2Z"
                fill="url(#gemini_grad_current)"
              />
              <defs>
                <linearGradient id="gemini_grad_current" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="35%" stopColor="#818CF8" />
                  <stop offset="70%" stopColor="#C084FC" />
                  <stop offset="100%" stopColor="#F472B6" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900">
              Google Gemini
            </h4>
            <p className="text-xs text-slate-500">
              Used for all mock interviews and AI evaluations.
            </p>
          </div>
        </div>

        <div>
          {isPersonalKey ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs">
              <svg className="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Personal Key (Active)</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span>Default Key (Active)</span>
            </span>
          )}
        </div>
      </div>

      <div className="divide-y divide-slate-100 text-sm">
        <div className="py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-slate-600 font-medium">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <span>Mode</span>
          </div>
          <span className="font-semibold text-slate-800 text-xs sm:text-sm">
            {isPersonalKey ? 'Personal API Key' : 'Default Platform Key'}
          </span>
        </div>

        <div className="py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-slate-600 font-medium">
            <div className="w-7 h-7 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18.178 8c5.096 0 5.096 8 0 8-2.688 0-4.425-2.688-6.178-5.312C10.253 8 8.516 8 5.822 8c-5.096 0-5.096 8 0 8 2.694 0 4.431-2.688 6.178-5.312C13.747 8 15.484 8 18.178 8z" />
              </svg>
            </div>
            <span>Mock Start Limit</span>
          </div>
          <span className="font-semibold text-slate-800 text-xs sm:text-sm">
            {isPersonalKey
              ? 'No limit (using your key)'
              : usage?.unlimited
              ? 'No limit (unlimited account)'
              : '2 per 24 hours'}
          </span>
        </div>

        <div className="py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-slate-600 font-medium">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span>Key Status</span>
          </div>
          {isPersonalKey ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <svg className="w-3 h-3 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Validated
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
              Default Platform Key
            </span>
          )}
        </div>

        {activeSince && (
          <div className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-slate-600 font-medium">
              <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <span>Active Since</span>
            </div>
            <span className="font-semibold text-slate-800 text-xs sm:text-sm">
              {activeSince}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
