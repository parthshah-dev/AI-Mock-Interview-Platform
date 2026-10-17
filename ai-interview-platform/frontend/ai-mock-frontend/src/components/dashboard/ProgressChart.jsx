import { useState } from 'react'

export default function ProgressChart({ performanceTrend = [], isLoading = false, onNavigate }) {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const formatChartDate = (dateString) => {
    if (!dateString) return ''
    try {
      const parts = dateString.split('-')
      if (parts.length >= 3) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        const monthIndex = parseInt(parts[1], 10) - 1
        return `${months[monthIndex] || parts[1]} ${parseInt(parts[2], 10)}`
      }
      const d = new Date(dateString)
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    } catch {
      return dateString
    }
  }

  const validItems = Array.isArray(performanceTrend)
    ? performanceTrend.filter((item) => item && typeof item.score === 'number' && !isNaN(item.score))
    : []

  const displayItems = validItems.slice(-8)

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          Your Progress
        </h2>
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('/analytics')}
          className="text-xs font-semibold text-violet-600 hover:text-violet-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <span>View Analytics</span>
          <span>&rarr;</span>
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center min-h-[190px]">
        {isLoading ? (
          <div className="space-y-4 py-4 animate-pulse">
            <div className="h-32 bg-slate-100 rounded-xl w-full" />
            <div className="flex justify-between">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-3 w-8 bg-slate-100 rounded" />
              ))}
            </div>
          </div>
        ) : displayItems.length === 0 ? (
          <div className="text-center py-6 px-4">
            <div className="w-12 h-12 rounded-full bg-violet-50 text-violet-500 mx-auto flex items-center justify-center mb-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">
              No performance data yet
            </p>
            <p className="text-xs text-slate-400 max-w-xs mx-auto mb-4">
              Complete your first mock interview to track your score progression over time.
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
          <div className="relative w-full pt-4">
            <div className="h-36 flex items-end justify-between gap-2 sm:gap-4 px-2 border-b border-slate-100 relative">
              <div className="absolute inset-x-0 top-0 border-b border-dashed border-slate-100 pointer-events-none" />
              <div className="absolute inset-x-0 top-1/2 border-b border-dashed border-slate-100 pointer-events-none" />

              {displayItems.map((item, index) => {
                const score = Math.max(0, Math.min(100, item.score))
                const barHeightPercent = Math.max(12, Math.round((score / 100) * 100))
                const isHovered = hoveredIndex === index

                return (
                  <div
                    key={item.interviewId || index}
                    className="flex-1 flex flex-col items-center justify-end h-full relative group cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    {isHovered && (
                      <div className="absolute -top-10 bg-slate-900 text-white text-[11px] font-semibold py-1 px-2.5 rounded-lg shadow-lg whitespace-nowrap z-20 pointer-events-none transition-all">
                        <div>Score: {score % 1 === 0 ? score : score.toFixed(1)}/100</div>
                        {item.role && <div className="text-[9px] text-slate-300 font-normal truncate max-w-[120px]">{item.role}</div>}
                      </div>
                    )}

                    <div
                      className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 ${
                        isHovered
                          ? 'bg-gradient-to-t from-violet-700 to-indigo-500 shadow-md scale-y-105'
                          : 'bg-gradient-to-t from-violet-600 to-indigo-500 hover:opacity-90'
                      }`}
                      style={{ height: `${barHeightPercent}%` }}
                    />
                  </div>
                )
              })}
            </div>

            <div className="flex justify-between items-center gap-2 sm:gap-4 px-2 pt-2.5">
              {displayItems.map((item, index) => (
                <div
                  key={item.interviewId || index}
                  className="flex-1 text-center text-[10px] sm:text-xs text-slate-400 font-medium truncate"
                  title={item.date}
                >
                  {formatChartDate(item.date)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
