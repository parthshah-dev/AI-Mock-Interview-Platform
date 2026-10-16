export function getMatchCategory(score) {
  const numericScore = Math.max(0, Math.min(100, Number(score) || 0))
  if (numericScore >= 80) {
    return {
      label: 'Strong Match',
      color: 'emerald',
      pillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      strokeColor: '#10B981',
      trackColor: '#E6F4EA',
    }
  }
  if (numericScore >= 65) {
    return {
      label: 'Good Match',
      color: 'amber',
      pillClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
      strokeColor: '#F59E0B',
      trackColor: '#FEF3C7',
    }
  }
  if (numericScore >= 50) {
    return {
      label: 'Moderate Match',
      color: 'orange',
      pillClass: 'bg-orange-50 text-orange-700 border-orange-200/80',
      strokeColor: '#F97316',
      trackColor: '#FFEDD5',
    }
  }
  return {
    label: 'Needs Improvement',
    color: 'rose',
    pillClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
    strokeColor: '#EF4444',
    trackColor: '#FFE4E6',
  }
}

export default function MatchScoreRing({ score, size = 'sm', showLabel = true, showBadge = false, className = '' }) {
  const numericScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)))
  const category = getMatchCategory(numericScore)

  if (size === 'lg') {
    const radius = 64
    const stroke = 9
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (numericScore / 100) * circumference

    return (
      <div className={`flex flex-col items-center justify-center ${className}`}>
        <div className="relative w-40 h-40 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="#F1F5F9"
              strokeWidth={stroke}
              fill="transparent"
            />
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke={category.strokeColor}
              strokeWidth={stroke}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {numericScore}%
            </span>
            {showLabel && (
              <span className="text-xs font-semibold text-slate-400 mt-0.5 uppercase tracking-wider">
                Match Score
              </span>
            )}
          </div>
        </div>

        {showBadge && (
          <div className="mt-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${category.pillClass}`}
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{category.label}</span>
            </span>
          </div>
        )}
      </div>
    )
  }

  const radius = 18
  const stroke = 3.5
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (numericScore / 100) * circumference

  return (
    <div className={`relative w-12 h-12 flex items-center justify-center shrink-0 ${className}`}>
      <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={radius}
          stroke="#F1F5F9"
          strokeWidth={stroke}
          fill="transparent"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          stroke={category.strokeColor}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[11px] font-bold text-slate-900 tracking-tight">
          {numericScore}%
        </span>
      </div>
    </div>
  )
}
