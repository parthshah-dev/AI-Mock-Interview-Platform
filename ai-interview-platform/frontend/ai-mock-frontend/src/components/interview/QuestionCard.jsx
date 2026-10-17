import { useState } from 'react'

export default function QuestionCard({
  questionText = '',
  turnNumber = 1,
  isFollowUp = false,
  speech = null,
}) {
  const [imageLoaded, setImageLoaded] = useState(false)

  const isSpeaking = speech?.isSpeaking
  const isPaused = speech?.isPaused
  const isBlocked = speech?.isBlocked
  const isSpoken = speech?.isSpoken
  const isUnsupported = speech?.isUnsupported
  const voiceEnabled = speech?.voiceEnabled
  const toggleVoice = speech?.toggleVoice

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-violet-100 text-[#6545FF] flex items-center justify-center shrink-0 mt-0.5">
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <path d="M8 9h8" />
            <path d="M8 13h6" />
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              Question
            </h2>
            {isFollowUp && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-700">
                Follow-up Question
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed">
            {questionText || 'Loading question...'}
          </p>
        </div>
      </div>

      {speech && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-2 px-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-xs transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            {!voiceEnabled ? (
              <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
                <span>Voice playback disabled</span>
              </div>
            ) : isSpeaking ? (
              <div className="flex items-center gap-2 text-violet-700 font-bold">
                <span className="flex items-end gap-0.5 h-3.5">
                  <span className="w-0.5 h-2 bg-violet-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-0.5 h-3.5 bg-violet-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-0.5 h-2.5 bg-violet-600 rounded-full animate-bounce" />
                </span>
                <span className="truncate">AI interviewer is speaking...</span>
              </div>
            ) : isPaused ? (
              <div className="flex items-center gap-1.5 text-amber-700 font-semibold">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="10" y1="15" x2="10" y2="9" />
                  <line x1="14" y1="15" x2="14" y2="9" />
                </svg>
                <span>Voice playback paused</span>
              </div>
            ) : isBlocked ? (
              <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
                <svg className="w-3.5 h-3.5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
                <span>Click to enable interviewer voice</span>
              </div>
            ) : isUnsupported ? (
              <div className="flex items-center gap-1.5 text-slate-400 font-medium">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>Voice playback unavailable</span>
              </div>
            ) : isSpoken ? (
              <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                <svg className="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                <span>Question read aloud</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>Auto-voice enabled</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {toggleVoice && (
              <button
                type="button"
                onClick={toggleVoice}
                title={voiceEnabled ? 'Disable interviewer voice' : 'Enable interviewer voice'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  voiceEnabled
                    ? 'text-slate-600 bg-white border border-slate-200/90 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/50 shadow-2xs'
                    : 'text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 shadow-2xs font-bold'
                }`}
              >
                {voiceEnabled ? (
                  <>
                    <svg className="w-3.5 h-3.5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                    <span>Disable Voice</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <line x1="23" y1="9" x2="17" y2="15" />
                      <line x1="17" y1="9" x2="23" y2="15" />
                    </svg>
                    <span>Enable Voice</span>
                  </>
                )}
              </button>
            )}

            {voiceEnabled && isBlocked && (
              <button
                type="button"
                onClick={speech.enableVoice}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-xs cursor-pointer transition-all active:scale-[0.98]"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>Play Voice</span>
              </button>
            )}

            {voiceEnabled && isSpeaking && (
              <>
                <button
                  type="button"
                  onClick={speech.pause}
                  title="Pause voice"
                  className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white border border-slate-200/80 shadow-2xs cursor-pointer transition-colors"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="10" y1="15" x2="10" y2="9" />
                    <line x1="14" y1="15" x2="14" y2="9" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={speech.stop}
                  title="Stop voice"
                  className="p-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-white border border-slate-200/80 shadow-2xs cursor-pointer transition-colors"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="6" y="6" width="12" height="12" rx="1" />
                  </svg>
                </button>
              </>
            )}

            {voiceEnabled && isPaused && (
              <>
                <button
                  type="button"
                  onClick={speech.resume}
                  title="Resume voice"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-violet-700 bg-violet-100 hover:bg-violet-200 border border-violet-200 cursor-pointer transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={speech.stop}
                  title="Stop voice"
                  className="p-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-white border border-slate-200/80 shadow-2xs cursor-pointer transition-colors"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="6" y="6" width="12" height="12" rx="1" />
                  </svg>
                </button>
              </>
            )}

            {voiceEnabled && !isSpeaking && !isPaused && !isBlocked && !isUnsupported && (
              <button
                type="button"
                onClick={speech.play}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200/90 hover:bg-slate-50 shadow-2xs cursor-pointer transition-colors"
              >
                <svg className="w-3.5 h-3.5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>{isSpoken ? 'Replay Question' : 'Play Question'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="w-full relative rounded-2xl overflow-hidden bg-slate-950 aspect-[16/9] max-h-72 sm:max-h-80 border border-slate-200/80 shadow-inner group">
        <img
          src="/Confident Virtual Meeting Presenter.png"
          alt="AI Interviewer"
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-tr from-slate-900 via-violet-950 to-slate-900">
            <div className="w-12 h-12 rounded-full border-2 border-violet-500/40 border-t-violet-400 animate-spin" />
          </div>
        )}

        <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md text-white text-xs font-semibold shadow-md border border-white/10 select-none">
          {voiceEnabled && isSpeaking ? (
            <>
              <span className="flex items-end gap-0.5 h-3">
                <span className="w-1 h-2 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-3 bg-violet-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-2 bg-violet-400 rounded-full animate-bounce" />
              </span>
              <span className="text-violet-200 font-bold">Speaking...</span>
            </>
          ) : !voiceEnabled ? (
            <>
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span className="text-slate-300">AI Interviewer (Muted)</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              <span>AI Interviewer</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
