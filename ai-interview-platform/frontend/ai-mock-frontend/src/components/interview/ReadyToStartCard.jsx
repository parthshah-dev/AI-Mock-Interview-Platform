export default function ReadyToStartCard({
  onStart,
  isStarting = false,
  disabled = false,
  disabledReason = null,
  onNavigate,
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col items-center text-center">
      <div className="w-full max-w-xs h-40 mx-auto mb-4 bg-gradient-to-br from-violet-50/40 via-white to-indigo-50/30 rounded-2xl flex items-center justify-center p-2 border border-violet-100/60 overflow-hidden">
        <img
          src="/Virtual Interview Across Screens.png"
          alt="Virtual Interview"
          className="w-full h-full object-contain"
        />
      </div>

      <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
        Ready to Start?
      </h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">
        Click the button below to begin your mock interview. Make sure you have a quiet environment and are ready to speak.
      </p>

      {disabledReason && (
        <div className="w-full mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 text-left flex items-start gap-2.5">
          <svg className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div className="flex-1">
            <span>{disabledReason}</span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/settings/ai-provider')}
                className="block mt-1 font-bold text-amber-900 underline hover:text-amber-950 cursor-pointer"
              >
                Configure personal Gemini key &rarr;
              </button>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={disabled || isStarting}
        onClick={onStart}
        className="w-full mt-5 py-4 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-700 hover:from-violet-500 hover:via-indigo-500 hover:to-violet-600 active:scale-[0.99] shadow-lg shadow-violet-500/25 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
      >
        {isStarting ? (
          <>
            <svg className="w-5 h-5 animate-spin text-white" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span>Starting Mock Interview...</span>
          </>
        ) : (
          <>
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>Start Mock Interview</span>
            <span className="text-base leading-none">&rarr;</span>
          </>
        )}
      </button>
    </div>
  )
}
