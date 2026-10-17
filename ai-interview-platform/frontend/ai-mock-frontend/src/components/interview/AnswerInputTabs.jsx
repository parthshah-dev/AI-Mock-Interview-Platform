import { useState, useRef, useEffect, useCallback } from 'react'

export default function AnswerInputTabs({
  onSubmitText,
  onSubmitAudio,
  isSubmitting = false,
  disabled = false,
  currentTurn = 1,
  onStartRecording,
}) {
  const [activeTab, setActiveTab] = useState('TYPE')
  const [textAnswer, setTextAnswer] = useState('')

  const [recordingState, setRecordingState] = useState('IDLE')
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [audioUrl, setAudioUrl] = useState(null)
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioFileName, setAudioFileName] = useState('')
  const [voiceError, setVoiceError] = useState(null)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const fileInputRef = useRef(null)

  const getSupportedMimeType = useCallback(() => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/wav',
    ]
    for (const type of types) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
        return type
      }
    }
    return ''
  }, [])

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [])

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      clearTimer()
      stopStream()
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [clearTimer, stopStream, audioUrl])

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60)
    const secs = totalSecs % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const startLiveRecording = async () => {
    if (onStartRecording) {
      onStartRecording()
    }
    setVoiceError(null)
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }
    setAudioBlob(null)
    setAudioFileName('')
    audioChunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mimeType = getSupportedMimeType()
      const options = mimeType ? { mimeType } : {}
      const recorder = new MediaRecorder(stream, options)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = () => {
        const mime = getSupportedMimeType() || 'audio/webm'
        const blob = new Blob(audioChunksRef.current, { type: mime })
        setAudioBlob(blob)
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        setRecordingState('RECORDED')
        stopStream()
      }

      recorder.start(250)
      setRecordingDuration(0)
      setRecordingState('RECORDING')

      timerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1)
      }, 1000)
    } catch (err) {
      setRecordingState('ERROR')
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setVoiceError('Microphone permission denied. Please allow microphone access in your browser settings.')
      } else {
        setVoiceError('Could not access microphone: ' + err.message)
      }
    }
  }

  const stopLiveRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
      clearTimer()
    }
  }

  const resetRecording = () => {
    clearTimer()
    stopStream()
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }
    audioChunksRef.current = []
    setAudioBlob(null)
    setAudioFileName('')
    setRecordingDuration(0)
    setRecordingState('IDLE')
    setVoiceError(null)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('audio/') && !file.name.match(/\.(webm|wav|mp3|ogg|m4a|mp4|aac)$/i)) {
      setVoiceError('Please upload a valid audio recording (.webm, .wav, .mp3, .ogg, .m4a).')
      return
    }

    if (file.size > 25 * 1024 * 1024) {
      setVoiceError('Audio file exceeds the maximum 25MB limit.')
      return
    }

    resetRecording()
    setAudioBlob(file)
    setAudioFileName(file.name)
    const url = URL.createObjectURL(file)
    setAudioUrl(url)
    setRecordingState('RECORDED')
    setActiveTab('RECORD')
  }

  const handleTextSubmit = (e) => {
    e.preventDefault()
    if (!textAnswer.trim() || isSubmitting || disabled) return
    onSubmitText(textAnswer.trim(), () => {
      setTextAnswer('')
    })
  }

  const handleAudioSubmit = async () => {
    if (!audioBlob || isSubmitting || disabled) return
    setRecordingState('UPLOADING')
    setVoiceError(null)

    await onSubmitAudio(
      audioBlob,
      () => {
        resetRecording()
        setActiveTab('TYPE')
      },
      (errMsg) => {
        setRecordingState('RECORDED')
        setVoiceError(errMsg || 'Audio submission failed. Please try again or retake.')
      }
    )
  }

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-xs space-y-5">
      <div className="flex items-center gap-6 border-b border-slate-100">
        <button
          type="button"
          onClick={() => setActiveTab('TYPE')}
          className={`pb-3 text-sm sm:text-base font-bold transition-all relative cursor-pointer ${
            activeTab === 'TYPE'
              ? 'text-[#6545FF]'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Type Your Answer</span>
          {activeTab === 'TYPE' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6545FF] rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('RECORD')}
          className={`pb-3 text-sm sm:text-base font-bold transition-all relative cursor-pointer ${
            activeTab === 'RECORD'
              ? 'text-[#6545FF]'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Record Your Answer</span>
          {activeTab === 'RECORD' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6545FF] rounded-full" />
          )}
        </button>
      </div>

      {activeTab === 'TYPE' ? (
        <form onSubmit={handleTextSubmit} className="space-y-4">
          <div className="relative rounded-2xl border border-slate-200/90 bg-slate-50/50 focus-within:bg-white focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/10 transition-all p-3.5 sm:p-4">
            <textarea
              rows={5}
              maxLength={2000}
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              placeholder="Type your answer here..."
              disabled={isSubmitting || disabled}
              className="w-full bg-transparent resize-none text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <div className="flex justify-end pt-1">
              <span className="text-xs text-slate-400 font-semibold select-none">
                {textAnswer.length}/2000
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isSubmitting || disabled}
                onClick={() => {
                  setActiveTab('RECORD')
                  startLiveRecording()
                }}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-200/90 hover:bg-slate-50 active:scale-[0.98] shadow-2xs flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <svg
                  className="w-4 h-4 text-violet-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
                <span>Start Recording</span>
              </button>

              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-500">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>00:00</span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.webm,.wav,.mp3,.ogg,.m4a,.aac"
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                type="button"
                disabled={isSubmitting || disabled}
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-200/90 hover:bg-slate-50 active:scale-[0.98] shadow-2xs flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <svg
                  className="w-4 h-4 text-slate-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span>Upload Audio</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || disabled || !textAnswer.trim()}
              className="py-2.5 px-6 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] shadow-md shadow-violet-500/25 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2 shrink-0"
            >
              {isSubmitting ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Submitting Answer...</span>
                </>
              ) : (
                <>
                  <span>Submit Answer</span>
                  <span className="text-base leading-none">&rarr;</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          {voiceError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
              <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{voiceError}</span>
            </div>
          )}

          {recordingState === 'IDLE' && (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center text-center space-y-4 bg-slate-50/50">
              <button
                type="button"
                onClick={startLiveRecording}
                disabled={isSubmitting || disabled}
                className="w-16 h-16 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-violet-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer group"
              >
                <svg
                  className="w-8 h-8 group-hover:scale-110 transition-transform"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
              </button>

              <div>
                <h4 className="text-sm font-bold text-slate-800">
                  Click to start recording your voice answer
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Speak clearly into your microphone. Once recorded, you can preview and submit your answer directly to the AI interviewer.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-violet-700 hover:text-violet-800 underline cursor-pointer"
                >
                  Or upload an audio file (.webm, .wav, .mp3)
                </button>
              </div>
            </div>
          )}

          {recordingState === 'RECORDING' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-8 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative flex items-center justify-center w-16 h-16 mx-auto">
                <span className="animate-ping absolute inset-0 rounded-full bg-rose-400 opacity-75 pointer-events-none" />
                <button
                  type="button"
                  onClick={stopLiveRecording}
                  className="relative z-10 w-16 h-16 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-500/30 hover:bg-rose-700 active:scale-95 transition-all cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-sm bg-white" />
                </button>
              </div>

              <div>
                <div className="flex items-center justify-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                  <span className="text-xl font-mono font-bold text-rose-700">
                    {formatTimer(recordingDuration)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Recording in progress. Click square to finish.</p>
              </div>

              <div className="flex items-center gap-1.5 h-6">
                {[40, 75, 100, 60, 90, 45, 80, 65, 95, 50, 70, 85].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 bg-rose-400 rounded-full animate-pulse"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 80}ms`,
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={stopLiveRecording}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-xs cursor-pointer"
              >
                Stop Recording
              </button>
            </div>
          )}

          {recordingState === 'RECORDED' && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Audio Recording Preview
                </span>
                {audioFileName && (
                  <span className="text-xs font-medium text-slate-500 truncate max-w-xs">
                    {audioFileName}
                  </span>
                )}
              </div>

              {audioUrl && (
                <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs">
                  <audio src={audioUrl} controls className="w-full h-10" />
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={resetRecording}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  Retake / Reset
                </button>

                <button
                  type="button"
                  disabled={isSubmitting || disabled}
                  onClick={handleAudioSubmit}
                  className="py-2.5 px-6 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/25 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  <span>Submit Voice Answer</span>
                  <span className="text-base leading-none">&rarr;</span>
                </button>
              </div>
            </div>
          )}

          {recordingState === 'UPLOADING' && (
            <div className="rounded-2xl border border-violet-200 bg-violet-50/40 p-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-10 h-10 rounded-full border-3 border-violet-600 border-t-transparent animate-spin" />
              <div>
                <h4 className="text-sm font-bold text-violet-950">
                  Uploading Audio &amp; Transcribing with AI...
                </h4>
                <p className="text-xs text-violet-700/80 mt-0.5">
                  Your speech is being analyzed and passed to the adaptive interview engine.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
