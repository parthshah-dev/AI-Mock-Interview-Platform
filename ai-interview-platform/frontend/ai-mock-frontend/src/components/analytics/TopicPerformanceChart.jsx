import { useState, useMemo } from 'react'

export default function TopicPerformanceChart({ topicPerformance = [], isLoading = false }) {
  const [sortOrder, setSortOrder] = useState('highest')
  const [viewLimit, setViewLimit] = useState(10)
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const sortedTopics = useMemo(() => {
    if (!Array.isArray(topicPerformance) || topicPerformance.length === 0) return []
    const list = [...topicPerformance]
    if (sortOrder === 'highest') {
      list.sort((a, b) => (b.score || 0) - (a.score || 0))
    } else if (sortOrder === 'lowest') {
      list.sort((a, b) => (a.score || 0) - (b.score || 0))
    } else if (sortOrder === 'questions') {
      list.sort((a, b) => (b.questionCount || 0) - (a.questionCount || 0))
    }
    return list
  }, [topicPerformance, sortOrder])

  const displayedTopics = useMemo(() => {
    if (viewLimit === 'all' || sortedTopics.length <= viewLimit) {
      return sortedTopics
    }
    return sortedTopics.slice(0, viewLimit)
  }, [sortedTopics, viewLimit])

  const yTicks = [10, 8, 6, 4, 2, 0]

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between overflow-hidden min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            Topic-wise Performance
          </h3>
          <span className="text-xs text-slate-400 cursor-help" title="Performance aggregated across questions by topic">
            <svg className="w-4 h-4 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium mr-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-violet-600 inline-block" />
            <span>Your Score</span>
          </div>

          <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200/60">
            <button
              type="button"
              onClick={() => setSortOrder('highest')}
              className={`px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer text-[11px] ${
                sortOrder === 'highest' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Highest
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('lowest')}
              className={`px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer text-[11px] ${
                sortOrder === 'lowest' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Lowest
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('questions')}
              className={`px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer text-[11px] ${
                sortOrder === 'questions' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Count
            </button>
          </div>

          {sortedTopics.length > 10 && (
            <button
              type="button"
              onClick={() => setViewLimit(viewLimit === 10 ? 'all' : 10)}
              className="text-[11px] font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
            >
              {viewLimit === 10 ? `Show All (${sortedTopics.length})` : 'Show Top 10'}
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="h-52 w-full bg-slate-50 rounded-2xl animate-pulse flex items-end gap-3 p-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex-1 bg-slate-200 rounded-t-lg" style={{ height: `${25 + i * 9}%` }} />
          ))}
        </div>
      ) : displayedTopics.length === 0 ? (
        <div className="py-12 text-center my-auto">
          <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-500 mx-auto flex items-center justify-center mb-2">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <p className="text-xs font-semibold text-slate-700 mb-1">
            No topic performance data yet
          </p>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Answer evaluation topics will appear here after your first completed mock interview.
          </p>
        </div>
      ) : (
        <div className="w-full min-w-0 overflow-x-auto pb-1 scrollbar-thin">
          <div className="flex h-56 min-w-full" style={{ minWidth: displayedTopics.length > 10 ? `${displayedTopics.length * 48}px` : 'auto' }}>
            <div className="w-6 sm:w-7 flex flex-col justify-between items-end pr-2 text-[10px] font-bold text-slate-400 select-none pb-7">
              {yTicks.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>

            <div className="flex-1 flex flex-col justify-between relative pl-1 min-w-0">
              <div className="absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between pointer-events-none">
                {yTicks.map((tick) => (
                  <div key={tick} className="border-b border-slate-100 w-full" />
                ))}
              </div>

              <div className="flex-1 flex items-end justify-between gap-1.5 sm:gap-2.5 px-1 z-10 min-w-0 pb-1">
                {displayedTopics.map((topicItem, index) => {
                  const score10 = topicItem.score != null ? topicItem.score / 10 : 0
                  const heightPercent = Math.max(6, Math.min(100, (score10 / 10) * 100))
                  const isHovered = hoveredIndex === index

                  return (
                    <div
                      key={topicItem.topic || index}
                      className="flex-1 min-w-[28px] max-w-[48px] flex flex-col items-center justify-end h-full relative group cursor-pointer"
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      {isHovered && (
                        <div className="absolute -top-11 bg-slate-900 text-white text-[11px] font-semibold py-1 px-2.5 rounded-lg shadow-xl whitespace-nowrap z-30 pointer-events-none animate-in fade-in duration-100">
                          <div className="font-bold">{topicItem.topic}</div>
                          <div className="text-[10px] text-violet-200">
                            Score: {score10.toFixed(1)}/10 · {topicItem.questionCount ?? 0} Qs
                          </div>
                        </div>
                      )}

                      <span className="text-[9px] sm:text-[10px] font-extrabold text-slate-700 mb-1 select-none">
                        {score10.toFixed(1)}
                      </span>

                      <div
                        className={`w-full rounded-t-lg transition-all duration-300 ${
                          isHovered
                            ? 'bg-gradient-to-t from-violet-700 to-indigo-600 shadow-md scale-y-105'
                            : 'bg-gradient-to-t from-violet-600 to-indigo-500 hover:brightness-110'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                  )
                })}
              </div>

              <div className="flex items-start justify-between gap-1.5 sm:gap-2.5 px-1 pt-1.5 border-t border-slate-100 h-6">
                {displayedTopics.map((topicItem, index) => (
                  <div
                    key={topicItem.topic || index}
                    className="flex-1 min-w-[28px] max-w-[48px] text-center text-[10px] sm:text-[11px] text-slate-500 font-semibold truncate hover:text-slate-800 transition-colors select-none"
                    title={topicItem.topic}
                  >
                    {topicItem.topic}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
