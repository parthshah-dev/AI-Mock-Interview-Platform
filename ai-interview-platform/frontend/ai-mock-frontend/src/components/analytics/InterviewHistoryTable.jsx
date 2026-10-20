import { useState, useMemo } from 'react'

export default function InterviewHistoryTable({ interviewHistory = [], practiceHistory = [], onNavigate, isLoading = false }) {
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5

  const combinedRecords = useMemo(() => {
    const list = []

    if (Array.isArray(interviewHistory)) {
      interviewHistory.forEach((ih) => {
        const isDefense = ih.interviewType === 'PROJECT_DEFENSE'
        let displayStatus = ih.status || 'COMPLETED'
        if (ih.hasPendingEvaluation || ih.evaluationStatus === 'PENDING') {
          displayStatus = 'EVALUATION_PENDING'
        } else if (ih.evaluationStatus === 'FAILED') {
          displayStatus = 'EVALUATION_FAILED'
        }

        list.push({
          id: `interview-${ih.interviewId}`,
          rawId: ih.interviewId,
          isPractice: false,
          typeKey: isDefense ? 'PROJECT_DEFENSE' : 'MOCK_INTERVIEW',
          typeLabel: isDefense ? 'Project Defense' : 'Mock Interview',
          title: ih.projectName || ih.role || (isDefense ? 'Project Defense' : 'Mock Interview'),
          date: ih.date,
          durationSeconds: ih.durationSeconds,
          overallScore: ih.overallScore,
          status: displayStatus,
          hasPendingEvaluation: ih.hasPendingEvaluation,
          reportUrl: `/interviews/${ih.interviewId}/report`,
        })
      })
    }

    if (Array.isArray(practiceHistory)) {
      practiceHistory.forEach((ph) => {
        list.push({
          id: `practice-${ph.id}`,
          rawId: ph.id,
          isPractice: true,
          typeKey: 'PRACTICE',
          typeLabel: 'Practice Session',
          title: `${ph.topic || 'Practice'} (${ph.questionCount || 10} Qs)`,
          date: ph.createdAt,
          durationSeconds: null,
          overallScore: ph.overallScore,
          status: ph.status || 'COMPLETED',
          hasPendingEvaluation: false,
          reportUrl: `/practice/${ph.id}`,
        })
      })
    }

    list.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0
      const dateB = b.date ? new Date(b.date).getTime() : 0
      return dateB - dateA
    })

    return list
  }, [interviewHistory, practiceHistory])

  const filteredRecords = useMemo(() => {
    return combinedRecords.filter((item) => {
      if (typeFilter !== 'ALL' && item.typeKey !== typeFilter) {
        return false
      }
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'COMPLETED' && item.status !== 'COMPLETED') return false
        if (statusFilter === 'EVALUATION_PENDING' && item.status !== 'EVALUATION_PENDING') return false
        if (statusFilter === 'IN_PROGRESS' && item.status !== 'IN_PROGRESS') return false
        if (statusFilter === 'ABANDONED' && item.status !== 'ABANDONED') return false
      }
      return true
    })
  }, [combinedRecords, typeFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const paginatedRecords = filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const formatDuration = (secs) => {
    if (secs == null || isNaN(secs) || secs <= 0) return '-'
    const mins = Math.floor(secs / 60)
    const remainingSecs = secs % 60
    return `${mins}m ${remainingSecs < 10 ? '0' : ''}${remainingSecs}s`
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    } catch {
      return dateStr
    }
  }

  const renderTypeBadge = (item) => {
    if (item.typeKey === 'PROJECT_DEFENSE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-violet-50 text-violet-700 border border-violet-100 text-xs font-bold">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>Project Defense</span>
        </span>
      )
    }
    if (item.typeKey === 'PRACTICE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-50 text-sky-700 border border-sky-100 text-xs font-bold">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" />
          </svg>
          <span>Practice Session</span>
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 text-xs font-bold">
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span>Mock Interview</span>
      </span>
    )
  }

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-bold">
            <svg className="w-3 h-3 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Completed</span>
          </span>
        )
      case 'EVALUATION_PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 text-xs font-bold">
            <svg className="w-3 h-3 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>Evaluation Pending</span>
          </span>
        )
      case 'EVALUATION_FAILED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 text-xs font-bold">
            <svg className="w-3 h-3 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>Evaluation Failed</span>
          </span>
        )
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-100 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
            <span>In Progress</span>
          </span>
        )
      case 'ABANDONED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>Abandoned</span>
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
            <span>{status}</span>
          </span>
        )
    }
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
            Interview History
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Your recent interviews and their performance. Click on a report to view detailed insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="appearance-none pl-8 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100/70 focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer"
            >
              <option value="ALL">All Types</option>
              <option value="MOCK_INTERVIEW">Mock Interview</option>
              <option value="PROJECT_DEFENSE">Project Defense</option>
              <option value="PRACTICE">Practice Session</option>
            </select>
            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
            </div>
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="appearance-none pl-3 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100/70 focus:outline-none focus:ring-2 focus:ring-violet-500/20 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="EVALUATION_PENDING">Pending Evaluation</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="ABANDONED">Abandoned</option>
            </select>
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 py-4 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-2xl w-full" />
          ))}
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="py-14 text-center my-auto">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <p className="text-sm font-bold text-slate-700 mb-1">
            No interview history found
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            {typeFilter !== 'ALL' || statusFilter !== 'ALL'
              ? 'Try resetting the filters to see more results.'
              : 'Complete your first interview or practice session to populate this history table.'}
          </p>
          {typeFilter !== 'ALL' || statusFilter !== 'ALL' ? (
            <button
              type="button"
              onClick={() => {
                setTypeFilter('ALL')
                setStatusFilter('ALL')
              }}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/interviews/new')}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors cursor-pointer"
            >
              Start New Interview &rarr;
            </button>
          )}
        </div>
      ) : (
        <div>
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Interview Type</th>
                  <th className="py-3 px-3">Title</th>
                  <th className="py-3 px-3">Duration</th>
                  <th className="py-3 px-3">Score</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-xs sm:text-sm">
                {paginatedRecords.map((item) => {
                  const score10 = item.overallScore != null ? (item.overallScore / 10).toFixed(1) : null

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-3 text-slate-600 font-medium whitespace-nowrap">
                        {formatDate(item.date)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {renderTypeBadge(item)}
                      </td>
                      <td className="py-3.5 px-3 text-slate-900 font-bold max-w-[220px] truncate" title={item.title}>
                        {item.title}
                      </td>
                      <td className="py-3.5 px-3 text-slate-500 font-medium whitespace-nowrap">
                        {formatDuration(item.durationSeconds)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {score10 != null ? (
                          <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100/70">
                            {score10} / 10
                          </span>
                        ) : (
                          <span className="text-slate-400 font-bold px-2.5 py-1">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {renderStatusBadge(item.status)}
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        {item.status === 'COMPLETED' ? (
                          <button
                            type="button"
                            onClick={() => onNavigate && onNavigate(item.reportUrl)}
                            className="px-3 py-1.5 rounded-xl border border-violet-200 text-violet-700 hover:bg-violet-50 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <span>View Report</span>
                            <span>&rarr;</span>
                          </button>
                        ) : item.status === 'EVALUATION_PENDING' ? (
                          <button
                            type="button"
                            onClick={() => onNavigate && onNavigate(item.reportUrl)}
                            className="px-3 py-1.5 rounded-xl border border-amber-200 text-amber-700 hover:bg-amber-50 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <span>View Progress</span>
                            <span>&rarr;</span>
                          </button>
                        ) : item.status === 'IN_PROGRESS' ? (
                          <button
                            type="button"
                            onClick={() => onNavigate && onNavigate(item.isPractice ? `/practice/${item.rawId}` : `/interviews/${item.rawId}`)}
                            className="px-3 py-1.5 rounded-xl border border-sky-200 text-sky-700 hover:bg-sky-50 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <span>Resume</span>
                            <span>&rarr;</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onNavigate && onNavigate(item.reportUrl)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <span>Details</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="lg:hidden space-y-3">
            {paginatedRecords.map((item) => {
              const score10 = item.overallScore != null ? (item.overallScore / 10).toFixed(1) : null

              return (
                <div key={item.id} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    {renderTypeBadge(item)}
                    <span className="text-[11px] text-slate-400 font-medium">
                      {formatDate(item.date)}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                      {item.title}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Score</span>
                      <div>
                        {score10 != null ? (
                          <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                            {score10} / 10
                          </span>
                        ) : (
                          <span className="text-slate-400 font-bold">-</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-0.5 text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Duration</span>
                      <p className="font-medium text-slate-700">{formatDuration(item.durationSeconds)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {renderStatusBadge(item.status)}
                    <button
                      type="button"
                      onClick={() => onNavigate && onNavigate(item.reportUrl)}
                      className="px-3 py-1 rounded-xl border border-violet-200 text-violet-700 hover:bg-violet-50 text-xs font-bold transition-all cursor-pointer"
                    >
                      View Report &rarr;
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
              <span className="text-xs text-slate-400 font-medium">
                Page {currentPage} of {totalPages} ({filteredRecords.length} total)
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pNum = idx + 1
                  if (totalPages > 5 && Math.abs(pNum - currentPage) > 2) return null
                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => setCurrentPage(pNum)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        currentPage === pNum
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {pNum}
                    </button>
                  )
                })}
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
