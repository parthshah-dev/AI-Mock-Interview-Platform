import { useState, useRef, useEffect } from 'react'

export default function MatchReportPicker({
  matchReports = [],
  selectedMatchId,
  selectedResumeId,
  selectedJobId,
  onSelectReport,
  onGenerateReport,
  isGeneratingReport = false,
  loading = false,
  onNavigate,
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const selected = matchReports.find((m) => String(m.id) === String(selectedMatchId))

  const matchingPairReport = matchReports.find(
    (m) =>
      selectedResumeId &&
      selectedJobId &&
      String(m.resumeId) === String(selectedResumeId) &&
      String(m.jobDescriptionId) === String(selectedJobId)
  )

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
          Match Report <span className="text-[11px] font-normal text-slate-400 capitalize">(Optional)</span>
        </label>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('/resume-match')}
            className="text-xs text-violet-600 hover:text-violet-700 font-semibold cursor-pointer"
          >
            All Match Reports &rarr;
          </button>
        )}
      </div>

      <button
        type="button"
        disabled={loading || matchReports.length === 0}
        onClick={() => setOpen(!open)}
        className="w-full h-18 px-4 bg-white border border-slate-200/90 hover:border-violet-300 rounded-2xl flex items-center justify-between text-left transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>

          <div className="truncate">
            {selected ? (
              <>
                <span className="text-sm font-bold text-slate-900 block truncate">
                  {Math.round(selected.overallScore)}% Match – {selected.jobTitle || 'Match Report'}
                </span>
                <span className="text-xs text-slate-500 block truncate mt-0.5">
                  {selected.createdAt ? `Created on ${formatDate(selected.createdAt)}` : 'Analyzed'}
                </span>
              </>
            ) : matchReports.length === 0 ? (
              <span className="text-sm font-medium text-slate-500">None (Optional · Resume only)</span>
            ) : (
              <span className="text-sm font-medium text-slate-400">Select a match report (Optional)</span>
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

      {selectedResumeId && selectedJobId && !matchingPairReport && (
        <div className="mt-3 p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-700 flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <p className="text-xs text-amber-800 font-medium leading-snug">
              No match report exists for this specific resume &amp; job description pair yet.
            </p>
          </div>

          <button
            type="button"
            disabled={isGeneratingReport}
            onClick={onGenerateReport}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            {isGeneratingReport ? (
              <>
                <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Generating (~15s)...</span>
              </>
            ) : (
              <span>Generate Match Report &rarr;</span>
            )}
          </button>
        </div>
      )}

      {open && (
        <div className="absolute z-30 mt-2 w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden py-1.5 animate-in fade-in zoom-in-95 duration-100 max-h-72 overflow-y-auto">
          <button
            type="button"
            onClick={() => {
              onSelectReport(null)
              setOpen(false)
            }}
            className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer border-b border-slate-100 ${
              !selectedMatchId ? 'bg-violet-50/80 text-violet-900 font-semibold' : 'hover:bg-slate-50 text-slate-700'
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
                <span className="text-sm font-semibold text-slate-800 block truncate">None (Optional)</span>
                <span className="text-xs text-slate-400 block truncate">Proceed without linking a match report</span>
              </div>
            </div>
            {!selectedMatchId && (
              <svg className="w-5 h-5 text-violet-600 shrink-0 ml-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>
          {matchReports.map((report) => {
            const isSelected = String(report.id) === String(selectedMatchId)
            const isPairMatch =
              selectedResumeId &&
              selectedJobId &&
              String(report.resumeId) === String(selectedResumeId) &&
              String(report.jobDescriptionId) === String(selectedJobId)

            return (
              <button
                key={report.id}
                type="button"
                onClick={() => {
                  onSelectReport(report)
                  setOpen(false)
                }}
                className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-violet-50/80 text-violet-900' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-violet-600 text-white' : 'bg-violet-100 text-violet-600'
                    }`}
                  >
                    <span className="text-[11px] font-extrabold">{Math.round(report.overallScore)}%</span>
                  </div>
                  <div className="truncate">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 block truncate">
                        {report.jobTitle || `Report #${report.id}`}
                      </span>
                      {isPairMatch && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">
                          Matches Selection
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 block truncate mt-0.5">
                      {report.createdAt ? `Created on ${formatDate(report.createdAt)}` : 'Completed'}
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
