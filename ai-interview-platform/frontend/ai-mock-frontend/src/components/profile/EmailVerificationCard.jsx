export default function EmailVerificationCard({ user }) {
  if (user === null || user?.emailVerified === undefined) {
    return null
  }

  const isVerified = Boolean(user?.emailVerified)

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Email Verification
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Verify your email address to secure your account and receive important updates.
        </p>
      </div>

      <div
        className={`p-5 sm:p-6 rounded-2xl border flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 ${
          isVerified
            ? 'bg-emerald-50/60 border-emerald-200/80'
            : 'bg-amber-50/60 border-amber-200/80'
        }`}
      >
        <div className="flex items-start gap-4 min-w-0 flex-1">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
              isVerified ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
            }`}
          >
            {isVerified ? (
              <svg className="w-6 h-6 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            )}
          </div>

          <div className="space-y-1 min-w-0">
            <h4 className="text-base font-bold text-slate-900 leading-snug">
              {isVerified ? 'Your email is verified' : 'Your email is not verified'}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {isVerified
                ? `You'll receive important notifications, interview updates and account activity alerts at ${user?.email || 'your registered email'}.`
                : `Your email address (${user?.email || 'your account email'}) has not been verified yet.`}
            </p>
          </div>
        </div>

        <div className="flex flex-col space-y-2 sm:space-y-2.5 shrink-0 w-full xl:w-auto pt-4 xl:pt-0 border-t xl:border-t-0 border-emerald-200/60">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
            <svg
              className={`w-4 h-4 shrink-0 ${isVerified ? 'text-emerald-600' : 'text-slate-400'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="font-medium whitespace-nowrap">Account security enabled</span>
          </div>

          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
            <svg
              className={`w-4 h-4 shrink-0 ${isVerified ? 'text-emerald-600' : 'text-slate-400'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="font-medium whitespace-nowrap">Receive interview updates</span>
          </div>

          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
            <svg
              className={`w-4 h-4 shrink-0 ${isVerified ? 'text-emerald-600' : 'text-slate-400'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="font-medium whitespace-nowrap">Get important notifications</span>
          </div>

          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
            <svg
              className={`w-4 h-4 shrink-0 ${isVerified ? 'text-emerald-600' : 'text-slate-400'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="font-medium whitespace-nowrap">Password recovery access</span>
          </div>
        </div>
      </div>
    </div>
  )
}
