import { useState, useRef, useEffect } from 'react'
import { resolveResumeDisplayName } from '../../services/resumeService'

export default function ResumePicker({
  resumes = [],
  selectedResumeId,
  onSelectResume,
  loading = false,
  onNavigate,
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const selected = resumes.find((r) => String(r.id) === String(selectedResumeId))

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const formatDate = (isoString) => {
    if (!isoString) return ''
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return ''
    }
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
          Resume <span className="text-violet-600">*</span>
        </label>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('/resumes')}
            className="text-xs text-violet-600 hover:text-violet-700 font-semibold cursor-pointer"
          >
            Manage Resumes &rarr;
          </button>
        )}
      </div>

      <button
        type="button"
        disabled={loading || resumes.length === 0}
        onClick={() => setOpen(!open)}
        className="w-full h-18 px-4 bg-white border border-slate-200/90 hover:border-violet-300 rounded-2xl flex items-center justify-between text-left transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>

          <div className="truncate">
            {selected ? (
              <>
                <span className="text-sm font-bold text-slate-900 block truncate">
                  {resolveResumeDisplayName(selected)}
                </span>
                <span className="text-xs text-slate-500 block truncate mt-0.5">
                  {selected.createdAt ? `Analyzed on ${formatDate(selected.createdAt)}` : 'Analyzed'}
                  {selected.overallScore ? ` · Score ${Math.round(selected.overallScore)}/100` : ''}
                </span>
              </>
            ) : resumes.length === 0 ? (
              <span className="text-sm font-medium text-slate-400">No analyzed resumes found</span>
            ) : (
              <span className="text-sm font-medium text-slate-400">Select an analyzed resume</span>
            )}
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
        <div className="absolute z-30 mt-2 w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden py-1.5 animate-in fade-in zoom-in-95 duration-100 max-h-72 overflow-y-auto">
          {resumes.map((resume) => {
            const isSelected = String(resume.id) === String(selectedResumeId)
            const displayName = resolveResumeDisplayName(resume)
            return (
              <button
                key={resume.id}
                type="button"
                onClick={() => {
                  onSelectResume(String(resume.id))
                  setOpen(false)
                }}
                className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-violet-50/80 text-violet-900' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <div className="truncate">
                    <span className="text-sm font-bold text-slate-900 block truncate">{displayName}</span>
                    <span className="text-xs text-slate-500 block truncate mt-0.5">
                      {resume.createdAt ? `Analyzed on ${formatDate(resume.createdAt)}` : 'Analyzed'}
                      {resume.overallScore ? ` · Score ${Math.round(resume.overallScore)}/100` : ''}
                    </span>
                  </div>
                </div>

                {isSelected && (
                  <svg className="w-5 h-5 text-violet-600 shrink-0 ml-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
