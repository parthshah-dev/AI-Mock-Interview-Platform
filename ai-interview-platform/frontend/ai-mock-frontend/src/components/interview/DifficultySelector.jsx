import { useState, useRef, useEffect } from 'react'

const DIFFICULTIES = [
  {
    id: 'EASY',
    label: 'Easy',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    desc: 'Foundational concepts, basic syntax, and direct algorithmic questions',
  },
  {
    id: 'MEDIUM',
    label: 'Medium',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    dotColor: 'bg-amber-500',
    desc: 'Real-world problem solving, trade-offs, and practical design challenges',
  },
  {
    id: 'HARD',
    label: 'Hard',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    dotColor: 'bg-rose-500',
    desc: 'Deep architecture, edge cases, distributed scaling, and concurrency',
  },
]

export default function DifficultySelector({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const selected = DIFFICULTIES.find((d) => d.id === value) || DIFFICULTIES[1]

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
        Difficulty Level <span className="text-violet-600">*</span>
      </label>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full h-13 px-4 bg-white border border-slate-200/90 hover:border-violet-300 rounded-2xl flex items-center justify-between text-left transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">{selected.label}</span>
            <span className={`w-2 h-2 rounded-full ${selected.dotColor}`} />
          </div>
        </div>

        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180 text-violet-600' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden py-1.5 animate-in fade-in zoom-in-95 duration-100">
          {DIFFICULTIES.map((diff) => {
            const isSelected = diff.id === value
            return (
              <button
                key={diff.id}
                type="button"
                onClick={() => {
                  onChange(diff.id)
                  setOpen(false)
                }}
                className={`w-full px-4 py-3 flex items-start gap-3.5 text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-violet-50/80 text-violet-900' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${diff.dotColor}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{diff.label}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${diff.badgeColor}`}>
                      {diff.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">{diff.desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
