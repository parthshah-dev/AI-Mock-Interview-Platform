import { useState, useRef, useEffect } from 'react'
import CompanyLogo from '../common/CompanyLogo'

export default function JobDescriptionPicker({
  jobs = [],
  selectedJobId,
  onSelectJob,
  loading = false,
  onNavigate,
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const selected = jobs.find((j) => String(j.id) === String(selectedJobId))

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
          Job Description <span className="text-[11px] font-normal text-slate-400 capitalize">(Optional)</span>
        </label>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('/jobs')}
            className="text-xs text-violet-600 hover:text-violet-700 font-semibold cursor-pointer"
          >
            Manage Jobs &rarr;
          </button>
        )}
      </div>

      <button
        type="button"
        disabled={loading || jobs.length === 0}
        onClick={() => setOpen(!open)}
        className="w-full h-18 px-4 bg-white border border-slate-200/90 hover:border-violet-300 rounded-2xl flex items-center justify-between text-left transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <CompanyLogo
            company={selected?.companyName || selected?.title}
            className="w-10 h-10 rounded-xl shrink-0"
          />

          <div className="truncate">
            {selected ? (
              <>
                <span className="text-sm font-bold text-slate-900 block truncate">
                  {selected.title || 'Job Description'}
                </span>
                <span className="text-xs text-slate-500 block truncate mt-0.5">
                  {selected.companyName ? `${selected.companyName} · ` : ''}
                  {selected.createdAt ? `Added on ${formatDate(selected.createdAt)}` : 'Analyzed'}
                </span>
              </>
            ) : jobs.length === 0 ? (
              <span className="text-sm font-medium text-slate-500">None (Optional · Resume only)</span>
            ) : (
              <span className="text-sm font-medium text-slate-400">Select a target job description (Optional)</span>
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
          <button
            type="button"
            onClick={() => {
              onSelectJob('')
              setOpen(false)
            }}
            className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer border-b border-slate-100 ${
              !selectedJobId ? 'bg-violet-50/80 text-violet-900 font-semibold' : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </div>
              <div className="truncate">
                <span className="text-sm font-semibold text-slate-800 block truncate">None (Resume-only interview)</span>
                <span className="text-xs text-slate-400 block truncate">Proceed without linking a target job</span>
              </div>
            </div>
            {!selectedJobId && (
              <svg className="w-5 h-5 text-violet-600 shrink-0 ml-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>

          {jobs.map((job) => {
            const isSelected = String(job.id) === String(selectedJobId)
            return (
              <button
                key={job.id}
                type="button"
                onClick={() => {
                  onSelectJob(String(job.id))
                  setOpen(false)
                }}
                className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-violet-50/80 text-violet-900' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CompanyLogo
                    company={job.companyName || job.title}
                    className="w-8 h-8 rounded-xl shrink-0"
                  />
                  <div className="truncate">
                    <span className="text-sm font-bold text-slate-900 block truncate">{job.title}</span>
                    <span className="text-xs text-slate-500 block truncate mt-0.5">
                      {job.companyName ? `${job.companyName} · ` : ''}
                      {job.createdAt ? `Added on ${formatDate(job.createdAt)}` : 'Analyzed'}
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
