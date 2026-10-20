export default function AccountOverviewCard({ user }) {
  const formatDate = (dateString) => {
    if (!dateString) return null
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return null
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return null
    }
  }

  const memberSince = formatDate(user?.createdAt)
  const isVerified = Boolean(user?.emailVerified)

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Account Overview
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Account details and authentication status.
        </p>
      </div>

      <div className="divide-y divide-slate-100 text-sm">
        {user?.id && (
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-slate-600 font-medium">
              <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>User ID</span>
            </div>
            <span className="font-semibold text-slate-900 font-mono text-xs bg-slate-100 px-2.5 py-1 rounded-lg">
              #{user.id}
            </span>
          </div>
        )}

        {user?.role && (
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-slate-600 font-medium">
              <svg className="w-4 h-4 text-violet-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span>Account Role</span>
            </div>
            <span className="font-semibold text-violet-700 bg-violet-50 border border-violet-100 px-2.5 py-0.5 rounded-full text-xs">
              {user.role}
            </span>
          </div>
        )}

        {memberSince && (
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-slate-600 font-medium">
              <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>Member Since</span>
            </div>
            <span className="font-semibold text-slate-800 text-xs sm:text-sm">
              {memberSince}
            </span>
          </div>
        )}

        {user?.emailVerified !== undefined && (
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-slate-600 font-medium">
              <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <span>Email Status</span>
            </div>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <svg className="w-3 h-3 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <svg className="w-3 h-3 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                Pending
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
