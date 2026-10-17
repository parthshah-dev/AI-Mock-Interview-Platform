export default function QuestionProgressBar({
  currentTurn = 1,
  questionCount = 5,
  status = 'IN_PROGRESS',
}) {
  const percent = Math.min(
    100,
    Math.max(0, Math.round((currentTurn / Math.max(1, questionCount)) * 100))
  )

  const isCompleted = status === 'COMPLETED'
  const isAbandoned = status === 'ABANDONED'

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
          Question {currentTurn} of {questionCount}
        </span>
      </div>

      <div className="w-full sm:flex-1 max-w-xs sm:max-w-md mx-auto px-1 sm:px-4">
        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 rounded-full transition-all duration-500 shadow-xs"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="flex items-center self-end sm:self-auto">
        {isCompleted ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-50 text-violet-700 border border-violet-200">
            <span className="w-2 h-2 rounded-full bg-violet-600" />
            Completed
          </span>
        ) : isAbandoned ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            Ended Early
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Interview in Progress
          </span>
        )}
      </div>
    </div>
  )
}
