import { useState, useEffect, useCallback, useRef } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import LiveInterviewHeader from '../components/interview/LiveInterviewHeader'
import QuestionProgressBar from '../components/interview/QuestionProgressBar'
import QuestionCard from '../components/interview/QuestionCard'
import AnswerInputTabs from '../components/interview/AnswerInputTabs'
import InterviewStatusSidebar from '../components/interview/InterviewStatusSidebar'
import InterviewCompletedView from '../components/interview/InterviewCompletedView'

import { getInterviewSession, submitTurn, submitAudioAnswer, abandonInterview } from '../services/interviewService'
import { useQuestionSpeech } from '../hooks/useQuestionSpeech'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function LiveInterviewPage({ interviewId, initialSession = null, onNavigate }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(initialSession)
  const [currentQuestion, setCurrentQuestion] = useState(initialSession?.firstQuestion || initialSession?.currentQuestion || '')
  const [currentTurn, setCurrentTurn] = useState(initialSession?.currentTurn || 1)
  const [status, setStatus] = useState(initialSession?.status || 'IN_PROGRESS')

  const [loading, setLoading] = useState(!initialSession)
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isEnding, setIsEnding] = useState(false)

  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const timerRef = useRef(null)

  const speech = useQuestionSpeech({
    questionText: currentQuestion,
    questionId: interviewId ? `${interviewId}-turn-${currentTurn}` : '',
    disabled: status !== 'IN_PROGRESS' || isSubmitting || loading,
    autoPlay: true,
  })

  const loadSession = useCallback(async () => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) onNavigate('/login')
      return
    }

    if (!initialSession) {
      setLoading(true)
    }
    setError(null)

    try {
      const [userData, sessionData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getInterviewSession(interviewId),
      ])

      setUser(userData)

      if (sessionData) {
        setSession(sessionData)
        setCurrentTurn(sessionData.currentTurn || 1)
        setStatus(sessionData.status || 'IN_PROGRESS')

        if (sessionData.currentQuestion) {
          setCurrentQuestion(sessionData.currentQuestion)
        } else if (initialSession?.firstQuestion && sessionData.currentTurn === 1) {
          setCurrentQuestion(initialSession.firstQuestion)
        }

        if (sessionData.startedAt) {
          const startTime = new Date(sessionData.startedAt).getTime()
          if (sessionData.completedAt) {
            const finishTime = new Date(sessionData.completedAt).getTime()
            setElapsedSeconds(Math.max(0, Math.floor((finishTime - startTime) / 1000)))
          } else {
            setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startTime) / 1000)))
          }
        }
      }
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setError(err.message || 'Failed to load interview session. You may not have access or the session has expired.')
    } finally {
      setLoading(false)
    }
  }, [interviewId, onNavigate, initialSession])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  useEffect(() => {
    if (status === 'IN_PROGRESS' && session?.startedAt) {
      const startTime = new Date(session.startedAt).getTime()
      timerRef.current = setInterval(() => {
        setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startTime) / 1000)))
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [status, session?.startedAt])

  const handleSubmitText = async (text, onSuccess) => {
    if (!text || isSubmitting || status !== 'IN_PROGRESS') return
    speech.stop()
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await submitTurn(interviewId, {
        answerText: text,
      })

      if (response?.isLastQuestion || !response?.nextQuestion) {
        setStatus('COMPLETED')
        setSession((prev) => ({
          ...prev,
          status: 'COMPLETED',
          completedAt: new Date().toISOString(),
        }))
        if (onSuccess) onSuccess()
        return
      }

      if (response?.nextQuestion) {
        setCurrentQuestion(response.nextQuestion)
        setCurrentTurn(response.turnNumber || currentTurn + 1)
        setSession((prev) => ({
          ...prev,
          currentTurn: response.turnNumber || currentTurn + 1,
        }))
        if (onSuccess) onSuccess()
      }
    } catch (err) {
      setError(err.message || 'Failed to submit answer. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitAudio = async (audioBlob, onSuccess, onError) => {
    if (!audioBlob || isSubmitting || status !== 'IN_PROGRESS') return
    speech.stop()
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await submitAudioAnswer(interviewId, audioBlob, currentTurn)

      if (response?.isLastQuestion || !response?.nextQuestion) {
        setStatus('COMPLETED')
        setSession((prev) => ({
          ...prev,
          status: 'COMPLETED',
          completedAt: new Date().toISOString(),
        }))
        if (onSuccess) onSuccess()
        return
      }

      if (response?.nextQuestion) {
        setCurrentQuestion(response.nextQuestion)
        setCurrentTurn(response.turnNumber || currentTurn + 1)
        setSession((prev) => ({
          ...prev,
          currentTurn: response.turnNumber || currentTurn + 1,
        }))
        if (onSuccess) onSuccess()
      }
    } catch (err) {
      const msg = err.message || 'Audio submission failed. Please try again.'
      setError(msg)
      if (onError) onError(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEndInterview = async () => {
    speech.stop()
    setIsEnding(true)
    try {
      await abandonInterview(interviewId)
      setStatus('ABANDONED')
      if (onNavigate) {
        onNavigate('/dashboard')
      } else {
        window.history.pushState({}, '', '/dashboard')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } catch (err) {
      setError(err.message || 'Failed to end interview session.')
    } finally {
      setIsEnding(false)
    }
  }

  const questionCount = session?.questionCount || 5
  const isCompleted = status === 'COMPLETED'
  const isAbandoned = status === 'ABANDONED'

  return (
    <AuthenticatedLayout
      currentPath={session?.interviewType === 'PROJECT_DEFENSE' ? '/project-defense' : '/interviews/new'}
      onNavigate={onNavigate}
      user={user}
      hideTopbar={isCompleted}
    >
      <div className="space-y-5 pb-12">
        {!isCompleted && (
          <LiveInterviewHeader
            elapsedSeconds={elapsedSeconds}
            onEndInterview={handleEndInterview}
            isEnding={isEnding}
            isCompleted={isCompleted || isAbandoned}
          />
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center justify-between animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <svg className="w-5 h-5 shrink-0 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadSession}
              className="text-xs font-bold underline hover:text-rose-900 cursor-pointer ml-3 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-3xl p-16 border border-slate-200/90 shadow-xs flex flex-col items-center justify-center text-center space-y-4 animate-pulse">
            <div className="w-12 h-12 rounded-full border-3 border-violet-600 border-t-transparent animate-spin" />
            <span className="text-sm font-bold text-slate-700">Connecting to interview room...</span>
          </div>
        ) : isCompleted ? (
          <InterviewCompletedView
            session={session}
            elapsedSeconds={elapsedSeconds}
            onNavigate={onNavigate}
            user={user}
            onRefreshStatus={loadSession}
          />
        ) : isAbandoned ? (
          <div className="bg-white rounded-3xl p-10 border border-slate-200/90 shadow-xs text-center max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">
              Interview Ended Early
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              This interview session was abandoned before all configured questions were answered.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/interviews/new')}
                className="py-2.5 px-5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 shadow-sm cursor-pointer"
              >
                Start New Interview
              </button>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/dashboard')}
                className="py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-slate-600 border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-150">
            <div className="lg:col-span-8 space-y-6">
              <QuestionProgressBar
                currentTurn={currentTurn}
                questionCount={questionCount}
                status={status}
              />

              <QuestionCard
                questionText={currentQuestion}
                turnNumber={currentTurn}
                isFollowUp={currentTurn > 1}
                speech={speech}
              />

              <AnswerInputTabs
                onSubmitText={handleSubmitText}
                onSubmitAudio={handleSubmitAudio}
                isSubmitting={isSubmitting}
                disabled={status !== 'IN_PROGRESS'}
                currentTurn={currentTurn}
                onStartRecording={() => speech.stop()}
              />
            </div>

            <div className="lg:col-span-4">
              <InterviewStatusSidebar
                currentTurn={currentTurn}
                questionCount={questionCount}
                elapsedSeconds={elapsedSeconds}
                status={status}
              />
            </div>
          </div>
        )}
      </div>
    </AuthenticatedLayout>
  )
}
