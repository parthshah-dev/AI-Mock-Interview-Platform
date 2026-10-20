export default function OverallPerformanceCard({ summary, isLoading = false }) {
  const averageScore = summary?.averageScore
  const score10 = averageScore != null ? Number((averageScore / 10).toFixed(1)) : null
  const totalInterviews = summary?.totalInterviews ?? 0
  const completedInterviews = summary?.completedInterviews ?? 0
  const inProgressInterviews = summary?.inProgressInterviews ?? 0
  const pendingInterviews = summary?.pendingInterviews ?? 0

  const radius = 38
  const circumference = 2 * Math.PI * radius
  const percent = score10 != null ? Math.min(100, Math.max(0, (score10 / 10) * 100)) : 0
  const strokeDashoffset = circumference - (percent / 100) * circumference

  const getProgressBadge = () => {
    if (score10 == null) return null
    if (score10 >= 8.0) {
      return {
        label: 'Great Progress!',
        bg: 'bg-[#ECFDF5]',
        border: 'border-[#A7F3D0]',
        text: 'text-[#065F46]',
        iconBg: 'bg-[#D1FAE5]',
        iconText: 'text-[#047857]',
        icon: (
          <svg className="w-3 h-3 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        ),
      }
    }
    if (score10 >= 6.0) {
      return {
        label: 'Solid Foundation',
        bg: 'bg-[#EEF2FF]',
        border: 'border-[#C7D2FE]',
        text: 'text-[#3730A3]',
        iconBg: 'bg-[#E0E7FF]',
        iconText: 'text-[#4338CA]',
        icon: (
          <svg className="w-3 h-3 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        ),
      }
    }
    return {
      label: 'Needs Practice',
      bg: 'bg-[#FEF6EC]',
      border: 'border-[#FDE5C7]',
      text: 'text-[#9A3412]',
      iconBg: 'bg-[#FCE5CB]',
      iconText: 'text-[#C25E00]',
      icon: (
        <svg className="w-3 h-3 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      ),
    }
  }

  const badge = getProgressBadge()

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs h-full flex flex-col justify-between overflow-hidden min-w-0">
      <div>
        <div className="flex items-center gap-1.5 mb-3">
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            Overall Performance
          </h3>
          <span className="text-xs text-slate-400 cursor-help" title="Performance aggregated across all completed interviews">
            <svg className="w-4 h-4 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3 py-2 animate-pulse">
            <div className="flex items-center justify-between gap-3">
              <div className="w-24 h-24 rounded-full bg-slate-100 shrink-0" />
              <div className="h-9 w-28 bg-slate-100 rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-2.5 mb-4">
              <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    className="stroke-slate-100 fill-none"
                    strokeWidth="9"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    className="stroke-[#10B981] fill-none transition-all duration-1000 ease-out"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                    {score10 != null ? score10.toFixed(1) : 'N/A'}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 mt-1">
                    out of 10
                  </span>
                </div>
              </div>

              {badge && (
                <div className={`px-3 py-1.5 rounded-full ${badge.bg} border ${badge.border} flex items-center gap-1.5 shadow-2xs shrink-0`}>
                  <div className={`w-5 h-5 rounded-full ${badge.iconBg} ${badge.iconText} flex items-center justify-center shrink-0`}>
                    {badge.icon}
                  </div>
                  <span className={`text-xs font-extrabold ${badge.text} whitespace-nowrap`}>
                    {badge.label}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              <div className="bg-[#F6F5FE] border border-[#EBE7FD] rounded-2xl p-2.5 sm:p-3 flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#EDE8FC] text-violet-600 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[11px] font-bold text-slate-600 leading-tight">Total Interviews</p>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none mt-1">{totalInterviews}</p>
                </div>
              </div>

              <div className="bg-[#EDFBF5] border border-[#D5F5E5] rounded-2xl p-2.5 sm:p-3 flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#DAF6E8] text-emerald-600 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[11px] font-bold text-slate-600 leading-tight">Completed</p>
                  <p className="text-xl sm:text-2xl font-black text-emerald-600 tracking-tight leading-none mt-1">{completedInterviews}</p>
                </div>
              </div>

              <div className="bg-[#FEF9EE] border border-[#FDEECC] rounded-2xl p-2.5 sm:p-3 flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FDEECC] text-amber-700 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[11px] font-bold text-slate-600 leading-tight">Evaluating</p>
                  <p className="text-xl sm:text-2xl font-black text-[#D97706] tracking-tight leading-none mt-1">{pendingInterviews}</p>
                </div>
              </div>

              <div className="bg-[#F0F8FF] border border-[#D8EDFD] rounded-2xl p-2.5 sm:p-3 flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#DCF0FE] text-sky-600 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[11px] font-bold text-slate-600 leading-tight">In Progress</p>
                  <p className="text-xl sm:text-2xl font-black text-[#0284C7] tracking-tight leading-none mt-1">{inProgressInterviews}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium text-center pt-3 leading-tight">
        Your average score across all completed interviews
      </p>
    </div>
  )
}
