import { resolveResumeDisplayName } from '../../services/resumeService'

export default function ResumeSelector({
  resumes = [],
  selectedResumeId,
  onSelectResume,
  loading = false,
  error = null,
  onNavigate,
}) {
  const selectedResume = resumes.find((r) => String(r.id) === String(selectedResumeId))

  const formatDate = (dateString) => {
    if (!dateString) return 'Recent'
    try {
      const d = new Date(dateString)
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    } catch {
      return 'Recent'
    }
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)] flex flex-col justify-between flex-1 transition-all hover:border-slate-200">
      <div>
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50/80 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100/60 shadow-xs">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Select a Resume
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Choose one of your analyzed resumes
            </p>
          </div>
        </div>

        {loading ? (
          <div className="h-16 bg-slate-100/80 rounded-2xl animate-pulse" />
        ) : error ? (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-100 text-xs text-rose-600">
            {error}
          </div>
        ) : resumes.length === 0 ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
            <p className="text-xs text-slate-600 font-semibold mb-2">
              No analyzed resumes found
            </p>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/resumes')}
              className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Upload a Resume</span>
              <span>&rarr;</span>
            </button>
          </div>
        ) : (
          <div className="relative">
            <div className="flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 hover:border-slate-300 transition-all focus-within:ring-2 focus-within:ring-violet-500 focus-within:border-transparent">
              <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 font-bold text-xs flex items-center justify-center shrink-0 border border-violet-200/60 select-none">
                PS
              </div>

              <div className="flex-1 min-w-0 pr-6">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {selectedResume ? resolveResumeDisplayName(selectedResume) : 'Choose a resume...'}
                </div>
                <div className="text-xs text-slate-400 font-medium truncate mt-0.5">
                  {selectedResume ? `Analyzed on ${formatDate(selectedResume.createdAt)}` : 'Select from dropdown'}
                </div>
              </div>

              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              <select
                value={selectedResumeId || ''}
                onChange={(e) => onSelectResume && onSelectResume(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-sm"
                aria-label="Select a Resume"
              >
                <option value="" disabled>Choose a resume...</option>
                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id}>
                    {resolveResumeDisplayName(resume)} — Analyzed on {formatDate(resume.createdAt)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
