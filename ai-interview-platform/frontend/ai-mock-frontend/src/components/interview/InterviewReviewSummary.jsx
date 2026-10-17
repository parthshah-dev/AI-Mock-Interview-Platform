import { resolveResumeDisplayName } from '../../services/resumeService'

export default function InterviewReviewSummary({
  formState,
  resumes = [],
  jobs = [],
  matchReports = [],
  onNavigate,
}) {
  const selectedResume = resumes.find((r) => String(r.id) === String(formState.resumeId))
  const selectedJob = jobs.find((j) => String(j.id) === String(formState.jobDescriptionId))
  const selectedReport = matchReports.find((m) => String(m.id) === String(formState.matchReportId))

  const resumeName = selectedResume ? resolveResumeDisplayName(selectedResume) : 'No Resume Selected'
  const jobTitle = selectedJob ? selectedJob.title : 'None (Resume-only interview)'
  const companyName = selectedJob?.companyName || ''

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

  const difficultyBadges = {
    EASY: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
    HARD: 'bg-rose-50 text-rose-700 border-rose-200',
  }

  const interviewTypeLabels = {
    TECHNICAL: 'Technical Interview',
    BEHAVIORAL: 'Behavioral Interview',
    MIXED: 'Mixed Technical & Behavioral',
    PROJECT_DEFENSE: 'Project Defense',
  }

  const questionTypesForType = {
    TECHNICAL: ['Technical', 'Coding', 'System Architecture'],
    BEHAVIORAL: ['Behavioral', 'Situational', 'Leadership'],
    MIXED: ['Technical', 'Behavioral', 'Coding', 'Situational'],
  }

  const tags = questionTypesForType[formState.interviewType] || ['Technical', 'Behavioral']

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
      <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        </div>
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
          Configuration Summary
        </h2>
      </div>

      <div className="divide-y divide-slate-100 text-sm">
        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600">Interview Type</span>
          </div>
          <span className="font-bold text-slate-900 text-right">
            {interviewTypeLabels[formState.interviewType] || formState.interviewType}
          </span>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600">Role / Position</span>
          </div>
          <span className="font-bold text-slate-900 text-right">{formState.role || 'Not specified'}</span>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600">Difficulty Level</span>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              difficultyBadges[formState.difficulty] || difficultyBadges.MEDIUM
            }`}
          >
            {formState.difficulty}
          </span>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500 min-w-0">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600 shrink-0">Resume</span>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-right min-w-0">
              <span className="font-bold text-slate-900 block truncate">{resumeName}</span>
              {selectedResume?.createdAt && (
                <span className="text-xs text-slate-400 block truncate">
                  Analyzed on {formatDate(selectedResume.createdAt)}
                </span>
              )}
            </div>
            {selectedResume && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(`/resumes/${selectedResume.id}`)}
                className="px-2.5 py-1 text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-lg cursor-pointer transition-colors shrink-0"
              >
                View
              </button>
            )}
          </div>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500 min-w-0">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600 shrink-0">Job Description</span>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-right min-w-0">
              <span className="font-bold text-slate-900 block truncate">{jobTitle}</span>
              <span className="text-xs text-slate-400 block truncate">
                {companyName ? `${companyName} · ` : ''}
                {selectedJob?.createdAt ? `Added on ${formatDate(selectedJob.createdAt)}` : ''}
              </span>
            </div>
            {selectedJob && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(`/jobs/${selectedJob.id}`)}
                className="px-2.5 py-1 text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-lg cursor-pointer transition-colors shrink-0"
              >
                View
              </button>
            )}
          </div>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500 min-w-0">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600 shrink-0">Match Report</span>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-right min-w-0">
              <span className="font-bold text-slate-900 block truncate">
                {selectedReport ? `${Math.round(selectedReport.overallScore)}% Match – ${selectedReport.jobTitle}` : 'None (Optional)'}
              </span>
              {selectedReport?.createdAt ? (
                <span className="text-xs text-slate-400 block truncate">
                  Created on {formatDate(selectedReport.createdAt)}
                </span>
              ) : (
                <span className="text-xs text-slate-400 block truncate">
                  No match report linked
                </span>
              )}
            </div>
            {selectedReport && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(`/matches/${selectedReport.id}`)}
                className="px-2.5 py-1 text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-lg cursor-pointer transition-colors shrink-0"
              >
                View
              </button>
            )}
          </div>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600">Number of Questions</span>
          </div>
          <span className="font-bold text-slate-900">{formState.questionCount}</span>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500">
            <svg className="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a4 4 0 0 0-4 4v2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z" />
            </svg>
            <span className="font-medium text-xs uppercase tracking-wider text-slate-600">Question Focus</span>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-end">
            {tags.map((t) => (
              <span key={t} className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-100">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
