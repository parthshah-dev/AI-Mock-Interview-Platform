import { useState, useEffect, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import { getInterviewSession, submitTurn, abandonInterview } from '../services/interviewService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function LiveInterviewPage({ interviewId, initialSession = null, onNavigate }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(initialSession)
  const [loading, setLoading] = useState(!initialSession)
  const [currentQuestion, setCurrentQuestion] = useState(initialSession?.firstQuestion || '')
  const [answerText, setAnswerText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [abandoning, setAbandoning] = useState(false)
  const [error, setError] = useState(null)

  const loadSession = useCallback(async () => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) onNavigate('/login')
      return
    }

    try {
      const [userData, sessionData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getInterviewSession(interviewId).catch(() => null),
      ])

      setUser(userData)
      if (sessionData) {
        setSession((prev) => ({ ...prev, ...sessionData }))
      }
    } catch {
      setError('Failed to load session details.')
    } finally {
      setLoading(false)
    }
  }, [interviewId, onNavigate])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  const handleSubmitAnswer = async (e) => {
    e.preventDefault()
    if (!answerText.trim() || submitting) return

    setSubmitting(true)
    setError(null)

    try {
      const res = await submitTurn(interviewId, {
        answer: answerText.trim(),
      })

      if (res?.nextQuestion) {
        setCurrentQuestion(res.nextQuestion)
        setAnswerText('')
        setSession((prev) => ({
          ...prev,
          currentTurn: (prev?.currentTurn || 1) + 1,
        }))
      } else if (res?.completed) {
        if (onNavigate) onNavigate('/analytics')
      }
    } catch (err) {
      setError(err.message || 'Failed to submit answer. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAbandon = async () => {
    if (!window.confirm('Are you sure you want to exit this interview session? Your progress will be saved.')) {
      return
    }

    setAbandoning(true)
    try {
      await abandonInterview(interviewId)
      if (onNavigate) {
        onNavigate('/interviews/new')
      } else {
        window.history.pushState({}, '', '/interviews/new')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } catch (err) {
      setError(err.message || 'Failed to exit session.')
    } finally {
      setAbandoning(false)
    }
  }

  const roleTitle = session?.role || 'Technical Interview'
  const currentTurn = session?.currentTurn || 1
  const questionCount = session?.questionCount || 10
  const progressPercent = Math.min(100, Math.round((currentTurn / questionCount) * 100))

  return (
    <AuthenticatedLayout
      currentPath="/interviews/new"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-violet-500/25">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-violet-700 uppercase tracking-wider">
                  Live Session #{interviewId}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                {roleTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              {session?.difficulty || 'MEDIUM'}
            </span>
            <button
              type="button"
              disabled={abandoning}
              onClick={handleAbandon}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
            >
              {abandoning ? 'Exiting...' : 'Exit Interview'}
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
            <span>Question {currentTurn} of {questionCount}</span>
            <span>{progressPercent}% Complete</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0 mt-1">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                Interviewer Question #{currentTurn}
              </span>
              <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                {currentQuestion || 'Generating your customized interview question...'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitAnswer} className="space-y-4 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Your Answer
              </label>
              <textarea
                rows={6}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your response here or speak clearly into your microphone..."
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400 font-medium">
                {answerText.trim().split(/\s+/).filter(Boolean).length} words
              </span>

              <button
                type="submit"
                disabled={submitting || !answerText.trim()}
                className="py-3 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-2"
              >
                {submitting ? (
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
                    <span>&rarr;</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AuthenticatedLayout>
  )
}
