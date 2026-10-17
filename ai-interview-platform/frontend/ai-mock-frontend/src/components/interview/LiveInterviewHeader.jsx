import { useState } from 'react'

export default function LiveInterviewHeader({
  elapsedSeconds = 0,
  onEndInterview,
  isEnding = false,
  isCompleted = false,
}) {
  const [showConfirm, setShowConfirm] = useState(false)

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60)
    const secs = totalSecs % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return (
    <>
      <div className="flex items-center justify-between py-2 sm:py-3 px-1 sm:px-2">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-3 w-3">
            {!isCompleted && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={`relative inline-flex rounded-full h-3 w-3 ${
                isCompleted ? 'bg-slate-400' : 'bg-emerald-500'
              }`}
            />
          </span>
          <span className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
            {isCompleted ? 'Interview Ended' : 'Live Interview'}
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2 text-slate-600 bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 shadow-2xs">
            <svg
              className="w-4 h-4 text-slate-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span className="text-xs sm:text-sm font-semibold tracking-wide">
              Time: {formatTimer(elapsedSeconds)}
            </span>
          </div>

          {!isCompleted && (
            <button
              type="button"
              disabled={isEnding}
              onClick={() => setShowConfirm(true)}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#6545FF] hover:bg-[#5839ee] active:scale-[0.98] shadow-xs cursor-pointer transition-all disabled:opacity-50"
            >
              {isEnding ? 'Ending...' : 'End Interview'}
            </button>
          )}
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                End Interview Early?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                Are you sure you want to exit? Your answered questions will be saved, but any remaining questions in this session will not be asked.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Keep Going
              </button>
              <button
                type="button"
                disabled={isEnding}
                onClick={async () => {
                  setShowConfirm(false)
                  await onEndInterview()
                }}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {isEnding ? 'Ending...' : 'Yes, End Interview'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
