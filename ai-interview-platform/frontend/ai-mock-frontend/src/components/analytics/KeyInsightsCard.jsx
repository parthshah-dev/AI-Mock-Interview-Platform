import { useState } from 'react'

export default function KeyInsightsCard({ insights = [], isLoading = false, onNavigate }) {
  const [showAll, setShowAll] = useState(false)

  const displayedInsights = showAll ? insights : insights.slice(0, 5)

  const formatInsightText = (text) => {
    if (!text) return ''
    const parts = text.split(/(\d+(?:\.\d+)?(?:\/\d+|%)?)/g)
    return parts.map((part, index) => {
      if (part && /^\d+(?:\.\d+)?(?:\/\d+|%)?$/.test(part)) {
        return (
          <strong key={index} className="font-extrabold text-slate-900">
            {part}
          </strong>
        )
      }
      return part
    })
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <svg className="w-4 h-4 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
                <circle cx="12" cy="12" r="4" />
              </svg>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              Key Insights
            </h3>
          </div>
          {insights.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
            >
              {showAll ? 'Show Less' : 'View All Insights'}
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3 py-2 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-slate-100 shrink-0" />
                <div className="h-4 bg-slate-100 rounded-md w-full" />
              </div>
            ))}
          </div>
        ) : displayedInsights.length === 0 ? (
          <div className="py-6 text-center">
            <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-500 mx-auto flex items-center justify-center mb-2">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </div>
            <p className="text-xs font-semibold text-slate-700 mb-1">
              No insights available yet
            </p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto mb-3">
              Complete more interviews and practice sessions to unlock personalized recommendations.
            </p>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/interviews/new')}
              className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
            >
              Start an Interview &rarr;
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {displayedInsights.map((insight, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-100">
                  <svg className="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span className="leading-snug">{formatInsightText(insight)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
