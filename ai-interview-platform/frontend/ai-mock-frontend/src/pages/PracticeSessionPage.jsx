import { useState, useEffect, useCallback, useRef } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import MarkdownRenderer from '../components/common/MarkdownRenderer'
import {
  getPracticeSession,
  savePracticeAnswer,
  submitPracticeTest,
  endPracticeSession,
  generatePracticeSession,
} from '../services/practiceService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function PracticeSessionPage({ practiceId, onNavigate }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [savingAnswer, setSavingAnswer] = useState(false)

  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(null)
  const [timeElapsedSeconds, setTimeElapsedSeconds] = useState(0)
  const timerRef = useRef(null)

  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [reviewFilter, setReviewFilter] = useState('ALL')

  const [showExitModal, setShowExitModal] = useState(false)
  const [isEnding, setIsEnding] = useState(false)

  const loadSession = useCallback(async () => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) onNavigate('/login')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [userData, sessionData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getPracticeSession(practiceId),
      ])

      setUser(userData)
      setSession(sessionData)

      if (sessionData?.questions && sessionData.questions.length > 0) {
        const answersMap = {}
        sessionData.questions.forEach((q) => {
          if (q.selectedOption) {
            answersMap[q.id] = q.selectedOption
          }
        })
        setSelectedAnswers(answersMap)

        if (sessionData.status === 'IN_PROGRESS') {
          const firstUnansweredIdx = sessionData.questions.findIndex((q) => !q.selectedOption)
          if (firstUnansweredIdx >= 0) {
            setActiveQuestionIndex(firstUnansweredIdx)
          } else {
            setActiveQuestionIndex(0)
          }
        }
      }

      if (sessionData?.status === 'IN_PROGRESS') {
        const startTime = sessionData.createdAt ? new Date(sessionData.createdAt).getTime() : Date.now()
        const elapsed = Math.max(0, Math.floor((Date.now() - startTime) / 1000))
        setTimeElapsedSeconds(elapsed)

        if (sessionData.durationMinutes && sessionData.durationMinutes > 0) {
          const totalSecs = sessionData.durationMinutes * 60
          const remaining = Math.max(0, totalSecs - elapsed)
          setTimeRemainingSeconds(remaining)
        }
      } else if (sessionData?.timeTakenSeconds) {
        setTimeElapsedSeconds(sessionData.timeTakenSeconds)
      }
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setError(err.message || 'Failed to load practice session.')
    } finally {
      setLoading(false)
    }
  }, [practiceId, onNavigate])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  useEffect(() => {
    if (session?.status !== 'IN_PROGRESS') {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    timerRef.current = setInterval(() => {
      setTimeElapsedSeconds((prev) => prev + 1)

      if (timeRemainingSeconds !== null) {
        setTimeRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            handleAutoSubmit()
            return 0
          }
          return prev - 1
        })
      }
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [session?.status, timeRemainingSeconds !== null])

  const handleAutoSubmit = async () => {
    try {
      await submitPracticeTest(practiceId, timeElapsedSeconds)
      await loadSession()
    } catch {
      // Ignore
    }
  }

  const handleSelectOption = async (optionLetter) => {
    if (session?.status !== 'IN_PROGRESS') return
    const currentQ = session?.questions?.[activeQuestionIndex]
    if (!currentQ) return

    const newOption = selectedAnswers[currentQ.id] === optionLetter ? null : optionLetter
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: newOption,
    }))

    setSavingAnswer(true)
    try {
      await savePracticeAnswer(practiceId, currentQ.id, newOption)
    } catch {
      // Recoverable error
    } finally {
      setSavingAnswer(false)
    }
  }

  const handleSubmitTest = async () => {
    setSubmitting(true)
    try {
      await submitPracticeTest(practiceId, timeElapsedSeconds)
      setShowSubmitModal(false)
      await loadSession()
    } catch (err) {
      setError(err.message || 'Failed to submit test. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExitSession = async () => {
    setIsEnding(true)
    try {
      await endPracticeSession(practiceId)
      setShowExitModal(false)
      if (onNavigate) {
        onNavigate('/practice')
      } else {
        window.history.pushState({}, '', '/practice')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } catch (err) {
      setError(err.message || 'Failed to end session.')
    } finally {
      setIsEnding(false)
    }
  }

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60)
    const secs = totalSecs % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const formatDurationLong = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60)
    const secs = totalSecs % 60
    return `${mins}m ${secs}s`
  }

  const isRevisionMode = session?.mode === 'REVISION_NOTES'
  const isTestCompleted = session?.status === 'COMPLETED'
  const isTestAbandoned = session?.status === 'ABANDONED'

  const questions = session?.questions || []
  const totalQuestions = questions.length
  const currentQ = questions[activeQuestionIndex] || null

  const answeredCount = Object.values(selectedAnswers).filter(Boolean).length
  const unansweredCount = Math.max(0, totalQuestions - answeredCount)
  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0

  const weakTopics = session?.topicBreakdown?.filter((tb) => tb.performanceLevel !== 'STRONG').map((tb) => tb.topic) || []
  const strongTopics = session?.topicBreakdown?.filter((tb) => tb.performanceLevel === 'STRONG').map((tb) => tb.topic) || []

  const filteredQuestions = questions.filter((q) => {
    if (reviewFilter === 'CORRECT') return Boolean(q.isCorrect)
    if (reviewFilter === 'INCORRECT') return !q.isCorrect && Boolean(q.selectedOption)
    if (reviewFilter === 'UNANSWERED') return !q.selectedOption
    return true
  })

  if (loading) {
    return (
      <AuthenticatedLayout currentPath="/practice" onNavigate={onNavigate} user={user} hideTopbar={true}>
        <div className="max-w-4xl mx-auto py-24 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-3 border-violet-600 border-t-transparent animate-spin" />
          <span className="text-xs font-bold text-slate-700">Loading session...</span>
        </div>
      </AuthenticatedLayout>
    )
  }

  if (isRevisionMode) {
    return (
      <AuthenticatedLayout currentPath="/practice" onNavigate={onNavigate} user={user} hideTopbar={true}>
        <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/practice')}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold"
              >
                <span>&larr;</span>
                <span>Back to Practice</span>
              </button>
              <div className="h-5 w-px bg-slate-200 hidden sm:block" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Revision Notes
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Ready for Review
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium truncate max-w-xl">
                  Topics: {session.topic}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('/practice')
                } else {
                  window.history.pushState({}, '', '/practice')
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }
              }}
              className="py-2.5 px-5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm shadow-violet-500/20 active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <span>Start MCQ Test on These Topics</span>
              <span>&rarr;</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs space-y-6 text-left">
            <MarkdownRenderer content={session.revisionNotes} />

            <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500 font-medium">
                Ready to validate your understanding with targeted questions?
              </div>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/practice')}
                className="py-3 px-6 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm shadow-violet-500/20 transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>Take an MCQ Test Now</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </AuthenticatedLayout>
    )
  }

  return (
    <AuthenticatedLayout currentPath="/practice" onNavigate={onNavigate} user={user} hideTopbar={true}>
      <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-in fade-in duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!isTestCompleted && !isTestAbandoned) {
                  setShowExitModal(true)
                } else if (onNavigate) {
                  onNavigate('/practice')
                } else {
                  window.history.pushState({}, '', '/practice')
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }
              }}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold"
            >
              <span>&larr;</span>
              <span>Back to Practice</span>
            </button>
            <div className="h-5 w-px bg-slate-200 hidden sm:block" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {isTestCompleted ? 'Test Scorecard & Review' : 'MCQ Practice Assessment'}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    isTestCompleted
                      ? 'bg-emerald-100 text-emerald-700'
                      : isTestAbandoned
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-violet-50 text-violet-700 border border-violet-200'
                  }`}
                >
                  {isTestCompleted ? 'Completed' : isTestAbandoned ? 'Abandoned' : 'In Progress'}
                </span>
                {session?.difficulty && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                    {session.difficulty}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium truncate max-w-xl">
                Topics: {session?.topic}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {!isTestCompleted && (
              <div
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold ${
                  timeRemainingSeconds !== null && timeRemainingSeconds < 120
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>
                  {timeRemainingSeconds !== null
                    ? `${formatTimer(timeRemainingSeconds)} Left`
                    : `Time: ${formatTimer(timeElapsedSeconds)}`}
                </span>
              </div>
            )}

            {!isTestCompleted && !isTestAbandoned && (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="py-2 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm shadow-violet-500/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                Submit Test
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadSession}
              className="font-bold underline hover:text-rose-900 cursor-pointer ml-3 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {isTestCompleted ? (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6 text-left">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-violet-600 uppercase tracking-wider block">
                    Assessment Performance
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {session.overallScore >= 70 ? 'Outstanding Work!' : 'Good Effort! Keep Practicing'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-lg leading-relaxed">
                    You answered {session.correctCount || 0} out of {totalQuestions} questions correctly. Review the question-by-question breakdown below to consolidate your knowledge.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-violet-50/60 border border-violet-100 flex items-center gap-5 shrink-0">
                  <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-violet-100"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-violet-600 transition-all duration-700"
                        strokeDasharray={`${session.overallScore || 0}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-base font-black text-slate-900">
                      {Math.round(session.overallScore || 0)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-500 block">Overall Score</span>
                    <span className="text-xl font-extrabold text-slate-900 block leading-tight mt-0.5">
                      {session.correctCount || 0} / {totalQuestions}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium block">
                      Time: {formatDurationLong(session.timeTakenSeconds || timeElapsedSeconds)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1">
                  <span className="text-xs font-bold text-emerald-700 block">Correct</span>
                  <span className="text-2xl font-black text-emerald-700 block">
                    {session.correctCount || 0}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-medium block">
                    {totalQuestions > 0 ? Math.round(((session.correctCount || 0) / totalQuestions) * 100) : 0}% accuracy
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 space-y-1">
                  <span className="text-xs font-bold text-rose-700 block">Incorrect</span>
                  <span className="text-2xl font-black text-rose-700 block">
                    {session.incorrectCount || 0}
                  </span>
                  <span className="text-[11px] text-rose-600 font-medium block">
                    Wrong choices
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1">
                  <span className="text-xs font-bold text-amber-700 block">Unanswered</span>
                  <span className="text-2xl font-black text-amber-700 block">
                    {session.unansweredCount || 0}
                  </span>
                  <span className="text-[11px] text-amber-600 font-medium block">
                    Counted as incorrect
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-xs font-bold text-slate-600 block">Difficulty</span>
                  <span className="text-xl font-black text-slate-900 block capitalize">
                    {session.difficulty ? session.difficulty.toLowerCase() : 'Mixed'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium block">
                    Target level
                  </span>
                </div>
              </div>

              {session.topicBreakdown && session.topicBreakdown.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold text-slate-900">Topic-Level Accuracy Breakdown</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {session.topicBreakdown.map((tb) => {
                      const acc = Math.round((tb.score || 0) * 10)
                      return (
                        <div key={tb.topic} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-800">{tb.topic}</span>
                            <span className={acc >= 70 ? 'text-emerald-600' : acc >= 50 ? 'text-amber-600' : 'text-rose-600'}>
                              {acc}% ({tb.questionCount} {tb.questionCount === 1 ? 'Q' : 'Qs'})
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                acc >= 70 ? 'bg-emerald-500' : acc >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${acc}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3">
                {weakTopics.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigate) {
                        onNavigate('/practice', { preselectedTopics: weakTopics })
                      } else {
                        window.history.pushState({ preselectedTopics: weakTopics }, '', '/practice')
                        window.dispatchEvent(new PopStateEvent('popstate'))
                      }
                    }}
                    className="py-2.5 px-5 rounded-xl text-xs sm:text-sm font-bold text-white bg-violet-600 hover:bg-violet-700 transition-colors cursor-pointer"
                  >
                    Practice Weak Topics ({weakTopics.join(', ')}) &rarr;
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('/practice')}
                  className="py-2.5 px-5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Try Another Test
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('/dashboard')}
                  className="py-2.5 px-5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6 text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Question Review</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Examine correct answers and comprehensive technical explanations.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {['ALL', 'CORRECT', 'INCORRECT', 'UNANSWERED'].map((filterKey) => (
                    <button
                      key={filterKey}
                      type="button"
                      onClick={() => setReviewFilter(filterKey)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer capitalize ${
                        reviewFilter === filterKey
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {filterKey.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {filteredQuestions.map((q) => {
                  const isCorrect = Boolean(q.isCorrect)
                  const isUnanswered = !q.selectedOption
                  return (
                    <div
                      key={q.id}
                      className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 space-y-4 bg-white"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-400">
                              Question {q.questionNumber} of {totalQuestions}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-100">
                              {q.topic || session.topic}
                            </span>
                            {q.difficulty && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                                {q.difficulty}
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                            {q.questionText}
                          </h4>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                            isCorrect
                              ? 'bg-emerald-100 text-emerald-800'
                              : isUnanswered
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isCorrect ? '\u2713 Correct' : isUnanswered ? 'Unanswered' : '\u2717 Incorrect'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {[
                          { letter: 'A', text: q.optionA },
                          { letter: 'B', text: q.optionB },
                          { letter: 'C', text: q.optionC },
                          { letter: 'D', text: q.optionD },
                        ].map((opt) => {
                          const isOptCorrect = opt.letter === q.correctOption
                          const isOptSelected = opt.letter === q.selectedOption
                          return (
                            <div
                              key={opt.letter}
                              className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 transition-colors ${
                                isOptCorrect
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950 ring-1 ring-emerald-400'
                                  : isOptSelected && !isOptCorrect
                                  ? 'bg-rose-50 border-rose-300 text-rose-950 ring-1 ring-rose-300'
                                  : 'bg-slate-50/60 border-slate-200 text-slate-700'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                                  isOptCorrect
                                    ? 'bg-emerald-600 text-white'
                                    : isOptSelected && !isOptCorrect
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-white text-slate-600 border border-slate-200'
                                }`}
                              >
                                {opt.letter}
                              </span>
                              <span className="flex-1 font-medium leading-relaxed pt-0.5">
                                {opt.text}
                              </span>
                              {isOptCorrect && (
                                <span className="text-emerald-700 font-bold text-xs shrink-0 pt-0.5">
                                  Correct
                                </span>
                              )}
                              {isOptSelected && !isOptCorrect && (
                                <span className="text-rose-700 font-bold text-xs shrink-0 pt-0.5">
                                  Your Choice
                                </span>
                              )}
                            </div>
                          )
                        })}
                      </div>

                      {q.explanation && (
                        <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-100 text-xs text-slate-700 leading-relaxed space-y-1">
                          <span className="font-bold text-violet-900 block">Explanation:</span>
                          <p>{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>
                    Question {activeQuestionIndex + 1} of {totalQuestions}
                  </span>
                  <span>{progressPct}% Answered</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-600 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {currentQ && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-6 text-left">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-violet-100 text-violet-700 text-xs font-black flex items-center justify-center">
                        Q{currentQ.questionNumber}
                      </span>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Question
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-50 text-violet-700 border border-violet-100">
                        {currentQ.topic || session?.topic}
                      </span>
                      {currentQ.difficulty && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                          {currentQ.difficulty}
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                    {currentQ.questionText}
                  </h2>

                  <div className="space-y-3 pt-2">
                    {[
                      { letter: 'A', text: currentQ.optionA },
                      { letter: 'B', text: currentQ.optionB },
                      { letter: 'C', text: currentQ.optionC },
                      { letter: 'D', text: currentQ.optionD },
                    ].map((opt) => {
                      const isSelected = selectedAnswers[currentQ.id] === opt.letter
                      return (
                        <div
                          key={opt.letter}
                          onClick={() => handleSelectOption(opt.letter)}
                          className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
                            isSelected
                              ? 'border-violet-600 bg-violet-50/50 shadow-xs ring-2 ring-violet-500/20'
                              : 'border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60 bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-violet-600 text-white'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {opt.letter}
                            </span>
                            <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                              {opt.text}
                            </span>
                          </div>

                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-violet-600 bg-violet-600'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={activeQuestionIndex === 0}
                      onClick={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
                      className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      &larr; Previous
                    </button>

                    <div className="text-xs text-slate-400 font-semibold">
                      {savingAnswer ? 'Saving...' : 'Auto-saved'}
                    </div>

                    <button
                      type="button"
                      disabled={activeQuestionIndex >= totalQuestions - 1}
                      onClick={() => setActiveQuestionIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                      className="py-2.5 px-5 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      Next &rarr;
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4 text-left">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Question Navigator</h3>
                  <span className="text-xs font-bold text-violet-700">
                    {answeredCount} / {totalQuestions}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, idx) => {
                    const isAnswered = Boolean(selectedAnswers[q.id])
                    const isCurrent = idx === activeQuestionIndex
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setActiveQuestionIndex(idx)}
                        className={`h-10 rounded-xl text-xs font-bold transition-all cursor-pointer relative ${
                          isCurrent
                            ? 'bg-violet-600 text-white ring-2 ring-violet-500 ring-offset-2'
                            : isAnswered
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    )
                  })}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Answered ({answeredCount})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                    <span>Unanswered ({unansweredCount})</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all shadow-sm shadow-violet-500/20 active:scale-[0.98] cursor-pointer"
                >
                  Submit Test Now
                </button>
              </div>

              <div className="p-5 sm:p-6 rounded-3xl bg-[#F8F9FE] border border-violet-100 text-left space-y-3">
                <div className="flex items-center gap-2 text-violet-700 font-bold text-xs uppercase tracking-wider">
                  <span>Test Instructions</span>
                </div>
                <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-violet-500 font-bold">&bull;</span>
                    <span>Click on any option (A, B, C, or D) to select it. Click again to unselect.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-500 font-bold">&bull;</span>
                    <span>Your answers auto-save immediately. You can navigate back and change answers before submitting.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-500 font-bold">&bull;</span>
                    <span>Unanswered questions count as incorrect in final score calculation.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 11 3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Submit Practice Test?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You have answered <strong>{answeredCount}</strong> out of <strong>{totalQuestions}</strong> questions.
              </p>
              {unansweredCount > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
                  {unansweredCount} question{unansweredCount === 1 ? ' is' : 's are'} unanswered and will be marked as incorrect.
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitTest}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 transition-colors cursor-pointer flex items-center gap-2"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Test'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showExitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <svg className="w-6 h-6 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Leave Active Assessment?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your selected answers are saved. You can submit now to get your score, or exit and return later.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isEnding}
                onClick={() => setShowExitModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Resume Test
              </button>
              <button
                type="button"
                disabled={isEnding}
                onClick={handleExitSession}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer"
              >
                {isEnding ? 'Exiting...' : 'Exit Assessment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  )
}
