import { useState, useMemo } from 'react'
import CompanyLogo from '../common/CompanyLogo'
import MatchScoreRing, { getMatchCategory } from './MatchScoreRing'

export default function MatchReportList({
  reports = [],
  resumesMap = {},
  jobsMap = {},
  loading = false,
  onNavigate,
}) {
  const [sortBy, setSortBy] = useState('recent')

  const formatDate = (dateString) => {
    if (!dateString) return { date: 'Recently', relative: '' }
    try {
      const d = new Date(dateString)
      const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      const now = new Date()
      const diffMs = now - d
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

      let relative = 'Today'
      if (diffDays === 1) relative = 'Yesterday'
      else if (diffDays > 1 && diffDays < 7) relative = `${diffDays} days ago`
      else if (diffDays >= 7 && diffDays < 14) relative = '1 week ago`'
      else if (diffDays >= 14 && diffDays < 30) relative = `${Math.floor(diffDays / 7)} weeks ago`
      else if (diffDays >= 30 && diffDays < 60) relative = '1 month ago'
      else if (diffDays >= 60) relative = `${Math.floor(diffDays / 30)} months ago`

      return { date, relative }
    } catch {
      return { date: 'Recently', relative: '' }
    }
  }

  const sortedReports = useMemo(() => {
    const list = [...reports]
    if (sortBy === 'recent') {
      return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    }
    if (sortBy === 'oldest') {
      return list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
    }
    if (sortBy === 'highest') {
      return list.sort((a, b) => (Number(b.overallScore) || 0) - (Number(a.overallScore) || 0))
    }
    if (sortBy === 'lowest') {
      return list.sort((a, b) => (Number(a.overallScore) || 0) - (Number(b.overallScore) || 0))
    }
    return list
  }, [reports, sortBy])

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">
            Your Match Reports
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Historical compatibility reports and skill gap insights
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <span className="text-xs font-semibold text-slate-400">Sort by</span>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-slate-50/80 hover:bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-1.5 pr-8 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer transition-all"
            >
              <option value="recent">Most Recent</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Match</option>
              <option value="lowest">Lowest Match</option>
            </select>
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-slate-100/70 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : sortedReports.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl bg-slate-50/50 border border-dashed border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-500 mx-auto flex items-center justify-center mb-3">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="m9 15 2 2 4-4" />
            </svg>
          </div>
          <p className="text-sm font-bold text-slate-800 mb-1">
            No match reports generated yet
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-2">
            Select a resume and job description above and click "Generate Match Report" to analyze compatibility.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {sortedReports.map((report) => {
            const jobInfo = jobsMap[report.jobDescriptionId]
            const resumeInfo = resumesMap[report.resumeId]
            const companyName = jobInfo?.company || 'Company'
            const resumeName = resumeInfo?.displayName || 'Resume.pdf'
            const { date, relative } = formatDate(report.createdAt)
            const category = getMatchCategory(report.overallScore)

            return (
              <div
                key={report.id}
                className="py-4 sm:py-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4 group transition-colors hover:bg-slate-50/60 -mx-3 px-3 rounded-2xl"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <CompanyLogo
                    company={companyName}
                    className="w-11 h-11"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate tracking-tight">
                      {report.jobTitle || jobInfo?.jobTitle || 'Target Position'}
                    </h4>
                    <p className="text-xs text-slate-400 truncate mt-0.5 font-medium">
                      <span>{companyName}</span>
                      <span className="mx-1.5 text-slate-300">•</span>
                      <span>{resumeName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-6 shrink-0">
                  <div className="text-left md:text-right">
                    <div className="text-xs font-bold text-slate-800">
                      {date}
                    </div>
                    {relative && (
                      <div className="text-[11px] font-medium text-slate-400">
                        {relative}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <MatchScoreRing score={report.overallScore} size="sm" />
                    <span
                      className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${category.pillClass}`}
                    >
                      {category.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate(`/matches/${report.id}`)}
                    className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200/90 text-slate-600 hover:text-violet-600 hover:border-violet-300 hover:bg-violet-50/50 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold shadow-xs"
                    title="View match report"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span className="hidden sm:inline">View</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
