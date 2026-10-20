import { useState } from 'react'

export default function RadarComparisonCard({ scoreBreakdown, topicPerformance = [], isLoading = false }) {
  const [hoveredPoint, setHoveredPoint] = useState(null)

  const items = [
    { label: 'Technical', fullLabel: 'Technical Accuracy', score: scoreBreakdown?.technicalAccuracy != null ? scoreBreakdown.technicalAccuracy / 10 : null },
    { label: 'Completeness', fullLabel: 'Completeness', score: scoreBreakdown?.completeness != null ? scoreBreakdown.completeness / 10 : null },
    { label: 'Communication', fullLabel: 'Communication', score: scoreBreakdown?.communication != null ? scoreBreakdown.communication / 10 : null },
    { label: 'Relevance', fullLabel: 'Relevance', score: scoreBreakdown?.relevance != null ? scoreBreakdown.relevance / 10 : null },
  ]

  const validItems = items.filter((item) => item.score != null)
  const hasData = validItems.length >= 2

  let strongest = null
  let weakest = null
  if (hasData) {
    strongest = [...validItems].sort((a, b) => b.score - a.score)[0]
    weakest = [...validItems].sort((a, b) => a.score - b.score)[0]
  }

  const cx = 160
  const cy = 110
  const maxR = 56

  const getCoordinates = (index, total, radius) => {
    const angle = (Math.PI * 2 / total) * index - Math.PI / 2
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    }
  }

  const levels = [0.25, 0.5, 0.75, 1.0]

  const userPoints = items.map((item, idx) => {
    const scoreVal = item.score != null ? Math.min(10, Math.max(0, item.score)) : 0
    const r = (scoreVal / 10) * maxR
    return getCoordinates(idx, items.length, r)
  })

  const polygonPath = userPoints.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs h-full flex flex-col justify-between overflow-hidden">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            Strengths vs Areas for Improvement
          </h3>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-500 mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" />
            <span>Your Score</span>
          </div>
        </div>

        {isLoading ? (
          <div className="w-48 h-48 rounded-full bg-slate-100 mx-auto my-3 animate-pulse" />
        ) : !hasData ? (
          <div className="py-10 text-center my-auto">
            <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-500 mx-auto flex items-center justify-center mb-2">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <p className="text-xs font-semibold text-slate-700 mb-1">
              Insufficient comparison data
            </p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
              Complete more evaluated interview questions to map your dimensional strengths and improvement areas.
            </p>
          </div>
        ) : (
          <div className="relative flex flex-col items-center w-full">
            <svg
              viewBox="0 0 320 220"
              className="w-full h-auto max-w-[290px] mx-auto select-none overflow-visible"
            >
              {levels.map((lvl, lIdx) => {
                const ringPoints = items.map((_, i) => getCoordinates(i, items.length, maxR * lvl))
                const pathStr = ringPoints.map((p) => `${p.x},${p.y}`).join(' ')
                return (
                  <polygon
                    key={lIdx}
                    points={pathStr}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="1"
                    strokeDasharray={lvl < 1.0 ? '3 3' : 'none'}
                  />
                )
              })}

              {items.map((_, idx) => {
                const outer = getCoordinates(idx, items.length, maxR)
                return (
                  <line
                    key={idx}
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                )
              })}

              <polygon
                points={polygonPath}
                fill="rgba(124, 58, 237, 0.25)"
                stroke="#7C3AED"
                strokeWidth="2.5"
                strokeLinejoin="round"
                className="transition-all duration-700 ease-out"
              />

              {userPoints.map((p, idx) => {
                const isHovered = hoveredPoint === idx
                return (
                  <circle
                    key={idx}
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 6 : 4}
                    fill="#7C3AED"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredPoint(idx)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                )
              })}

              {items.map((item, idx) => {
                const isTop = idx === 0
                const isRight = idx === 1
                const isBottom = idx === 2
                const isLeft = idx === 3

                let xPos = cx
                let yPos = cy
                let textAnchor = 'middle'

                if (isTop) {
                  xPos = cx
                  yPos = cy - (maxR + 12)
                  textAnchor = 'middle'
                } else if (isRight) {
                  xPos = cx + maxR + 8
                  yPos = cy + 4
                  textAnchor = 'start'
                } else if (isBottom) {
                  xPos = cx
                  yPos = cy + maxR + 16
                  textAnchor = 'middle'
                } else if (isLeft) {
                  xPos = cx - (maxR + 8)
                  yPos = cy + 4
                  textAnchor = 'end'
                }

                return (
                  <text
                    key={idx}
                    x={xPos}
                    y={yPos}
                    textAnchor={textAnchor}
                    className="text-[10px] sm:text-[11px] font-bold fill-slate-700 select-none"
                  >
                    {item.label}
                    {item.score != null ? ` (${item.score.toFixed(1)})` : ''}
                  </text>
                )
              })}
            </svg>

            {hoveredPoint !== null && (
              <div className="absolute top-1 bg-slate-900 text-white text-[11px] font-semibold py-1 px-3 rounded-lg shadow-lg pointer-events-none z-10 transition-all">
                {items[hoveredPoint].fullLabel}: {items[hoveredPoint].score != null ? items[hoveredPoint].score.toFixed(1) : '-'}/10
              </div>
            )}
          </div>
        )}
      </div>

      {hasData && strongest && weakest && (
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
          <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-100/70 flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Strongest Area</span>
            <span className="font-extrabold text-slate-900 truncate">{strongest.fullLabel}</span>
            <span className="text-[11px] font-bold text-emerald-700">{strongest.score.toFixed(1)}/10</span>
          </div>
          <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-100/70 flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Area to Improve</span>
            <span className="font-extrabold text-slate-900 truncate">{weakest.fullLabel}</span>
            <span className="text-[11px] font-bold text-amber-700">{weakest.score.toFixed(1)}/10</span>
          </div>
        </div>
      )}
    </div>
  )
}
