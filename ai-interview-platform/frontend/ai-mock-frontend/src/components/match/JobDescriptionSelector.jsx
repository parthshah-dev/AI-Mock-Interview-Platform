import CompanyLogo from '../common/CompanyLogo'

export default function JobDescriptionSelector({
  jobs = [],
  selectedJobId,
  onSelectJob,
  loading = false,
  error = null,
  onNavigate,
}) {
  const selectedJob = jobs.find((j) => String(j.id) === String(selectedJobId))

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
          <div className="w-12 h-12 rounded-2xl bg-emerald-50/80 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/60 shadow-xs">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Select a Job Description
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Choose one of your analyzed job descriptions
            </p>
          </div>
        </div>

        {loading ? (
          <div className="h-16 bg-slate-100/80 rounded-2xl animate-pulse" />
        ) : error ? (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-100 text-xs text-rose-600">
            {error}
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
            <p className="text-xs text-slate-600 font-semibold mb-2">
              No analyzed job descriptions found
            </p>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/jobs')}
              className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Analyze a Job Description</span>
              <span>&rarr;</span>
            </button>
          </div>
        ) : (
          <div className="relative">
            <div className="flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 hover:border-slate-300 transition-all focus-within:ring-2 focus-within:ring-violet-500 focus-within:border-transparent">
              <CompanyLogo
                company={selectedJob?.company || selectedJob?.jobTitle}
                className="w-10 h-10"
              />

              <div className="flex-1 min-w-0 pr-6">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {selectedJob?.jobTitle || 'Choose a job description...'}
                </div>
                <div className="text-xs text-slate-400 font-medium truncate mt-0.5">
                  {selectedJob
                    ? `${selectedJob.company || 'Company'} • Added on ${formatDate(selectedJob.createdAt)}`
                    : 'Select from dropdown'}
                </div>
              </div>

              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              <select
                value={selectedJobId || ''}
                onChange={(e) => onSelectJob && onSelectJob(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-sm"
                aria-label="Select a Job Description"
              >
                <option value="" disabled>Choose a job description...</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.jobTitle} {job.company ? `(${job.company})` : ''} — Added on {formatDate(job.createdAt)}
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
