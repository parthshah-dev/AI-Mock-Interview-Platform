import CompanyLogo from '../common/CompanyLogo'

export default function SourceDocumentCard({ type = 'resume', title, subtitle, dateText, targetId, onNavigate }) {
  const isResume = type === 'resume'

  const handleClick = () => {
    if (!targetId || !onNavigate) return
    const path = isResume ? `/resumes/${targetId}` : `/jobs/${targetId}`
    onNavigate(path)
  }

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-4 transition-all hover:border-slate-200">
      <div className="flex items-start gap-3.5">
        {isResume ? (
          <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0 border border-violet-100">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
        ) : (
          <CompanyLogo company={subtitle} className="w-11 h-11" />
        )}

        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
            {isResume ? 'Resume Used' : 'Job Description Used'}
          </span>
          <h4 className="text-sm font-bold text-slate-900 truncate">
            {title || (isResume ? 'Resume' : 'Target Role')}
          </h4>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {subtitle ? `${subtitle} • ` : ''}{dateText || 'Added recently'}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
        <button
          type="button"
          onClick={handleClick}
          disabled={!targetId}
          className="text-xs font-semibold text-violet-600 hover:text-violet-700 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <span>{isResume ? 'View Resume' : 'View Job Description'}</span>
          <span>&rarr;</span>
        </button>
      </div>
    </div>
  )
}
