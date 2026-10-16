import { useState, useRef, useEffect } from 'react'

const DEFAULT_PRESET_ROLES = [
  'Backend Developer',
  'Frontend Developer',
  'Full Stack Developer',
  'Software Engineer',
  'DevOps Engineer',
  'Data Scientist',
  'Machine Learning Engineer',
  'Mobile Developer',
  'System Architect',
  'Cloud Solutions Architect',
]

export default function RoleSelector({ value, onChange, suggestedRole = '' }) {
  const [open, setOpen] = useState(false)
  const [isCustom, setIsCustom] = useState(false)
  const [customInput, setCustomInput] = useState('')
  const containerRef = useRef(null)

  useEffect(() => {
    if (value && !DEFAULT_PRESET_ROLES.includes(value) && value !== suggestedRole) {
      setIsCustom(true)
      setCustomInput(value)
    }
  }, [value, suggestedRole])

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const availableRoles = [
    ...(suggestedRole && !DEFAULT_PRESET_ROLES.includes(suggestedRole) ? [suggestedRole] : []),
    ...DEFAULT_PRESET_ROLES,
  ]

  const handleSelect = (roleName) => {
    setIsCustom(false)
    onChange(roleName)
    setOpen(false)
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (customInput.trim()) {
      onChange(customInput.trim())
      setOpen(false)
    }
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
        Role / Position <span className="text-violet-600">*</span>
      </label>

      {isCustom ? (
        <div className="relative flex items-center">
          <div className="absolute left-4 w-5 h-5 text-violet-600 pointer-events-none">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setCustomInput(e.target.value)
              onChange(e.target.value)
            }}
            placeholder="e.g. Senior Platform Engineer"
            className="w-full h-13 pl-12 pr-24 bg-white border border-violet-400 rounded-2xl text-sm font-semibold text-slate-900 shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            autoFocus
          />
          <button
            type="button"
            onClick={() => {
              setIsCustom(false)
              setOpen(true)
            }}
            className="absolute right-3 px-2.5 py-1 text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-xl cursor-pointer transition-colors"
          >
            Presets
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="w-full h-13 px-4 bg-white border border-slate-200/90 hover:border-violet-300 rounded-2xl flex items-center justify-between text-left transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <span className="text-sm font-bold text-slate-900 truncate">
              {value || 'Select target role'}
            </span>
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
      )}

      {open && (
        <div className="absolute z-30 mt-2 w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden py-2 animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-60 overflow-y-auto px-1.5 space-y-0.5">
            {availableRoles.map((roleName) => {
              const isSelected = value === roleName
              return (
                <button
                  key={roleName}
                  type="button"
                  onClick={() => handleSelect(roleName)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-colors flex items-center justify-between cursor-pointer ${
                    isSelected ? 'bg-violet-50 text-violet-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="truncate">{roleName}</span>
                  {isSelected && (
                    <svg className="w-4 h-4 text-violet-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>

          <div className="border-t border-slate-100 pt-2 px-2 mt-1">
            <button
              type="button"
              onClick={() => {
                setIsCustom(true)
                setCustomInput(value || '')
                setOpen(false)
              }}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold text-violet-700 hover:bg-violet-50 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Type custom role...</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
