import { useState, useEffect } from 'react'
import { getPracticeHistory } from '../../services/practiceService'

export default function PracticeHistoryModal({ isOpen, onClose, onNavigate }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isOpen) return

    let isMounted = true
    setLoading(true)
    setError(null)

    getPracticeHistory()
      .then((data) => {
        if (isMounted) setHistory(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (isMounted) setError(err.message || 'Failed to load practice history.')
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [isOpen])

  if (!isOpen) return null

  const formatDate = (isoStr) => {
    if (!isoStr) return 'Recent'
    const date = new Date(isoStr)
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleSelectSession = (id) => {
    onClose()
    if (onNavigate) {
      onNavigate(`/practice/${id}`)
    } else {
      window.history.pushState({}, '', `/practice/${id}`)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 text-slate-800 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Practice History</h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Review your past MCQ tests and revision notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
              <div className="w-8 h-8 rounded-full border-2 border-violet-600 border-t-transparent animate-spin" />
              <span className="text-xs font-semibold text-slate-500">Loading history...</span>
            </div>
          )}

          {error && !loading && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {!loading && !error && history.length === 0 && (
            <div className="py-12 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <h3 className="text-sm font-bold text-slate-800">No practice sessions found</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                You haven&apos;t taken any MCQ tests or generated revision notes yet.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            history.map((item) => {
              const isRevision = item.mode === 'REVISION_NOTES'
              const isCompleted = item.status === 'COMPLETED'
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-slate-200/90 hover:border-violet-300 hover:bg-violet-50/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left bg-white"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 truncate block">
                        {item.topic || 'General Practice'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isRevision
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-violet-50 text-violet-700 border border-violet-200'
                        }`}
                      >
                        {isRevision ? 'Revision Notes' : 'MCQ Test'}
                      </span>
                      {item.difficulty && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          {item.difficulty}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                      <span>{formatDate(item.createdAt)}</span>
                      <span>&bull;</span>
                      {!isRevision && (
                        <>
                          <span>{item.questionCount || 10} Questions</span>
                          <span>&bull;</span>
                        </>
                      )}
                      <span
                        className={`font-semibold ${
                          isCompleted ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {isCompleted ? 'Completed' : item.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                    {!isRevision && item.overallScore !== null && item.overallScore !== undefined && (
                      <div className="text-right">
                        <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">
                          Score
                        </span>
                        <span className="text-base font-black text-violet-700 block">
                          {Math.round(item.overallScore)}%
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleSelectSession(item.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 transition-colors cursor-pointer"
                    >
                      {isRevision ? 'View Notes \u2192' : 'View Test \u2192'}
                    </button>
                  </div>
                </div>
              )
            })}
        </div>

        <div className="pt-2 flex justify-end shrink-0 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
