import { useState } from 'react'

export default function PerformanceTrendChart({ performanceTrend = [], isLoading = false }) {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const validItems = Array.isArray(performanceTrend)
    ? performanceTrend.filter((item) => item && typeof item.score === 'number' && !isNaN(item.score))
    : []

  const yTicks = [10, 8, 6, 4, 2, 0]

  const formatTrendDate = (dateString) => {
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

  const svgWidth = 500
  const svgHeight = 200
  const padLeft = 10
  const padRight = 10
  const padTop = 15
  const padBottom = 25

  const chartW = svgWidth - padLeft - padRight
  const chartH = svgHeight - padTop - padBottom

  const points = validItems.map((item, idx) => {
    const x = validItems.length === 1
      ? padLeft + chartW / 2
      : padLeft + (idx / (validItems.length - 1)) * chartW

    const score10 = Math.min(10, Math.max(0, item.score / 10))
    const y = padTop + chartH - (score10 / 10) * chartH

    return { x, y, score10, ...item }
  })

  let linePath = ''
  let areaPath = ''
  if (points.length === 1) {
    linePath = `M ${padLeft} ${points[0].y} L ${padLeft + chartW} ${points[0].y}`
  } else if (points.length > 1) {
    linePath = points.reduce((acc, curr, idx, arr) => {
      if (idx === 0) return `M ${curr.x} ${curr.y}`
      const prev = arr[idx - 1]
      const cpX1 = prev.x + (curr.x - prev.x) / 2
      const cpY1 = prev.y
      const cpX2 = prev.x + (curr.x - prev.x) / 2
      const cpY2 = curr.y
      return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`
    }, '')

    const firstPoint = points[0]
    const lastPoint = points[points.length - 1]
    const baselineY = padTop + chartH
    areaPath = `${linePath} L ${lastPoint.x} ${baselineY} L ${firstPoint.x} ${baselineY} Z`
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            Performance Trend
          </h3>
          <span className="text-xs text-slate-400 cursor-help" title="Score progression across completed interviews">
            <svg className="w-4 h-4 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
          <span className="w-4 h-0.5 bg-violet-600 inline-block rounded-full" />
          <span className="w-2 h-2 rounded-full bg-violet-600 inline-block -ml-2" />
          <span>Your Score</span>
        </div>
      </div>

      {isLoading ? (
        <div className="h-52 w-full bg-slate-50 rounded-2xl animate-pulse flex items-center justify-center">
          <div className="w-4/5 h-24 bg-slate-200/60 rounded-xl" />
        </div>
      ) : validItems.length === 0 ? (
        <div className="py-12 text-center my-auto">
          <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-500 mx-auto flex items-center justify-center mb-2">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <p className="text-xs font-semibold text-slate-700 mb-1">
            No historical trend data
          </p>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Complete multiple mock interviews to view your performance trajectory over time.
          </p>
        </div>
      ) : (
        <div className="relative pt-4 pb-2">
          <div className="flex h-52">
            <div className="w-6 sm:w-8 flex flex-col justify-between items-end pr-2 text-[10px] font-bold text-slate-400 select-none">
              {yTicks.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>

            <div className="flex-1 relative">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {yTicks.map((tick) => (
                  <div key={tick} className="border-b border-slate-100 w-full" />
                ))}
              </div>

              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {areaPath && (
                  <path d={areaPath} fill="url(#trendGradient)" />
                )}

                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-all duration-700 ease-out"
                  />
                )}

                {points.map((pt, idx) => {
                  const isHovered = hoveredIndex === idx
                  return (
                    <g key={pt.interviewId || idx}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 7 : 5}
                        fill="#7C3AED"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      />
                    </g>
                  )
                })}
              </svg>

              {hoveredIndex !== null && points[hoveredIndex] && (
                <div
                  className="absolute -top-10 bg-slate-900 text-white text-[11px] font-semibold py-1 px-2.5 rounded-lg shadow-xl whitespace-nowrap z-30 pointer-events-none -translate-x-1/2 transition-all duration-100"
                  style={{
                    left: `${(points[hoveredIndex].x / svgWidth) * 100}%`,
                  }}
                >
                  <div className="font-bold">
                    Score: {points[hoveredIndex].score10.toFixed(1)}/10
                  </div>
                  <div className="text-[10px] text-violet-200">
                    {formatTrendDate(points[hoveredIndex].date)}
                    {points[hoveredIndex].role ? ` · ${points[hoveredIndex].role}` : ''}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex pl-6 sm:pl-8 pt-2">
            <div className="flex-1 flex justify-between items-center text-[10px] sm:text-[11px] text-slate-400 font-semibold px-1">
              {points.map((pt, idx) => (
                <span key={pt.interviewId || idx} className="truncate max-w-[60px]" title={pt.date}>
                  {formatTrendDate(pt.date)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
