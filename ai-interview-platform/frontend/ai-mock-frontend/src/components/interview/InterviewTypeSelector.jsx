import { useState, useRef, useEffect } from 'react'

const INTERVIEW_TYPES = [
  {
    id: 'TECHNICAL',
    label: 'Technical Interview',
    shortLabel: 'Technical',
    desc: 'DSA, language internals, system architecture & code quality',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    id: 'BEHAVIORAL',
    label: 'Behavioral Interview',
    shortLabel: 'Behavioral',
    desc: 'STAR scenarios, leadership, teamwork & cultural alignment',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M8 9h8" />
        <path d="M8 13h6" />
      </svg>
    ),
  },
  {
    id: 'MIXED',
    label: 'Mixed Technical & Behavioral',
    shortLabel: 'Mixed',
    desc: 'Comprehensive interview covering technical skills and behavioral fit',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="21" x2="4" y2="14" />
        <line x1="4" y1="10" x2="4" y2="3" />
        <line x1="12" y1="21" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12" y2="3" />
        <line x1="20" y1="21" x2="20" y2="16" />
        <line x1="20" y1="12" x2="20" y2="3" />
        <line x1="1" y1="14" x2="7" y2="14" />
        <line x1="9" y1="8" x2="15" y2="8" />
        <line x1="17" y1="16" x2="23" y2="16" />
      </svg>
    ),
  },
]

export default function InterviewTypeSelector({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const selected = INTERVIEW_TYPES.find((t) => t.id === value) || INTERVIEW_TYPES[0]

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
        Interview Type <span className="text-violet-600">*</span>
      </label>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full h-13 px-4 bg-white border border-slate-200/90 hover:border-violet-300 rounded-2xl flex items-center justify-between text-left transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            {selected.icon}
          </div>
          <div className="truncate">
            <span className="text-sm font-bold text-slate-900 block truncate">
              {selected.label}
            </span>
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
          {INTERVIEW_TYPES.map((type) => {
            const isSelected = type.id === value
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  onChange(type.id)
                  setOpen(false)
                }}
                className={`w-full px-4 py-3 flex items-start gap-3.5 text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-violet-50/80 text-violet-900' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected ? 'bg-violet-600 text-white shadow-xs shadow-violet-500/30' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {type.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{type.label}</span>
                    {isSelected && (
                      <span className="text-violet-600 font-bold text-xs">Selected</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">{type.desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
