export default function InterviewStatusSidebar({
  currentTurn = 1,
  questionCount = 5,
  elapsedSeconds = 0,
  status = 'IN_PROGRESS',
}) {
  const percent = Math.min(
    100,
    Math.max(0, Math.round((currentTurn / Math.max(1, questionCount)) * 100))
  )

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60)
    const secs = totalSecs % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const radius = 38
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percent / 100) * circumference

  const isCompleted = status === 'COMPLETED'
  const isAbandoned = status === 'ABANDONED'

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2v20M17 5v14M7 9v6M22 11v2M2 11v2" />
              </svg>
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
              Interview Status
            </h3>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
              isCompleted
                ? 'bg-violet-50 text-violet-700 border-violet-200'
                : isAbandoned
                ? 'bg-slate-100 text-slate-600 border-slate-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isCompleted
                  ? 'bg-violet-600'
                  : isAbandoned
                  ? 'bg-slate-400'
                  : 'bg-emerald-500 animate-pulse'
              }`}
            />
            <span>{isCompleted ? 'Finished' : isAbandoned ? 'Ended' : 'Active'}</span>
          </span>
        </div>

        <div className="flex items-center gap-5 sm:gap-6 pt-1">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="text-slate-100 stroke-current"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="text-emerald-500 stroke-current transition-all duration-700 ease-out"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-lg font-black text-slate-900 leading-none">
                {percent}%
              </span>
              <span className="text-[10px] font-medium text-slate-400 mt-0.5">
                Progress
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Questions</span>
              <span className="font-extrabold text-slate-900">
                {currentTurn} / {questionCount}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Time Elapsed</span>
              <span className="font-extrabold text-slate-900 font-mono">
                {formatTimer(elapsedSeconds)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Status</span>
              <span className="font-extrabold text-slate-900">
                {isCompleted ? 'Completed' : isAbandoned ? 'Abandoned' : 'In Progress'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-50 text-[#6545FF] flex items-center justify-center">
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              <path d="M5 3v4" />
              <path d="M19 17v4" />
              <path d="M3 5h4" />
              <path d="M17 19h4" />
            </svg>
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Adaptive Follow-up
          </h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Based on your response, you may get a follow-up question on specific aspects of your answer.
        </p>

        <div className="w-full rounded-2xl overflow-hidden flex items-center justify-center p-1">
          <img
            src="/Lavender Cloud Chat Support.png"
            alt="Adaptive Follow-up"
            className="w-full max-h-36 sm:max-h-40 object-contain drop-shadow-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Quick Tips
          </h3>
        </div>

        <ul className="space-y-3 text-xs sm:text-sm text-slate-700 font-medium">
          <li className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span>Be clear and concise</span>
          </li>
          <li className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span>Highlight relevant experience</span>
          </li>
          <li className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span>Show problem-solving skills</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
