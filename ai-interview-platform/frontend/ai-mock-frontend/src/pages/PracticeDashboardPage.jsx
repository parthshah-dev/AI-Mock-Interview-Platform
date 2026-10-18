import { useState, useEffect, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import PracticeHistoryModal from '../components/practice/PracticeHistoryModal'
import { getPracticeDashboard, generatePracticeSession } from '../services/practiceService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function PracticeDashboardPage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [mode, setMode] = useState('MCQ_TEST')
  const [activeTab, setActiveTab] = useState('RECOMMENDED')
  const [selectedTopics, setSelectedTopics] = useState(['Java', 'DBMS', 'DSA'])
  const [customTopicInput, setCustomTopicInput] = useState('')
  const [questionCount, setQuestionCount] = useState(10)
  const [difficulty, setDifficulty] = useState('MIXED')
  const [durationMinutes, setDurationMinutes] = useState(15)
  const [sourceInterviewId, setSourceInterviewId] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generationError, setGenerationError] = useState(null)

  const [historyModalOpen, setHistoryModalOpen] = useState(false)
  const [howItWorksOpen, setHowItWorksOpen] = useState(false)

  const loadData = useCallback(async () => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) onNavigate('/login')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [userData, dashData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getPracticeDashboard(),
      ])

      setUser(userData)
      setDashboardData(dashData)

      if (dashData?.recommendedTopics && dashData.recommendedTopics.length > 0) {
        setSelectedTopics(dashData.recommendedTopics.slice(0, 3).map((t) => t.topic))
      } else if (dashData?.allTopics && dashData.allTopics.length > 0) {
        setSelectedTopics(dashData.allTopics.slice(0, 3).map((t) => t.topic))
      }
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setError(err.message || 'Failed to load practice dashboard.')
    } finally {
      setLoading(false)
    }
  }, [onNavigate])

  useEffect(() => {
    loadData()
  }, [loadData])

  const toggleTopic = (topicName) => {
    setSelectedTopics((prev) =>
      prev.includes(topicName) ? prev.filter((t) => t !== topicName) : [...prev, topicName]
    )
  }

  const handleAddCustomTopic = (e) => {
    e.preventDefault()
    const trimmed = customTopicInput.trim()
    if (!trimmed) return
    if (!selectedTopics.includes(trimmed)) {
      setSelectedTopics((prev) => [...prev, trimmed])
    }
    setCustomTopicInput('')
  }

  const handleGenerate = async () => {
    if (selectedTopics.length === 0) {
      setGenerationError('Please select at least one topic to practice.')
      return
    }

    setGenerating(true)
    setGenerationError(null)

    try {
      const session = await generatePracticeSession({
        topics: selectedTopics,
        mode,
        difficulty,
        questionCount: mode === 'MCQ_TEST' ? questionCount : 0,
        durationMinutes: mode === 'MCQ_TEST' && durationMinutes > 0 ? durationMinutes : null,
        sourceInterviewId: sourceInterviewId ? Number(sourceInterviewId) : null,
      })

      if (session?.id) {
        if (onNavigate) {
          onNavigate(`/practice/${session.id}`)
        } else {
          window.history.pushState({}, '', `/practice/${session.id}`)
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      }
    } catch (err) {
      setGenerationError(err.message || 'Failed to generate practice session. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const getTopicIcon = (topicName) => {
    const t = topicName.toLowerCase()
    if (t.includes('dbms') || t.includes('database') || t.includes('sql')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          </svg>
        </div>
      )
    }
    if (t.includes('java') || t.includes('spring') || t.includes('backend') || t.includes('api')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
            <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
            <line x1="6" y1="6" x2="6.01" y2="6" />
            <line x1="6" y1="18" x2="6.01" y2="18" />
          </svg>
        </div>
      )
    }
    if (t.includes('dsa') || t.includes('structure') || t.includes('algorithm')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
        </div>
      )
    }
    if (t.includes('network') || t.includes('os') || t.includes('operating')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <line x1="3.6" y1="9" x2="20.4" y2="9" />
            <line x1="3.6" y1="15" x2="20.4" y2="15" />
            <path d="M11.5 3a17 17 0 0 0 0 18" />
            <path d="M12.5 3a17 17 0 0 1 0 18" />
          </svg>
        </div>
      )
    }
    return (
      <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      </div>
    )
  }

  const summary = dashboardData?.summary
  const recommendedTopics = dashboardData?.recommendedTopics || []
  const allTopics = dashboardData?.allTopics || []
  const completedInterviews = dashboardData?.completedInterviews || []

  return (
    <AuthenticatedLayout currentPath="/practice" onNavigate={onNavigate} user={user}>
      <div className="space-y-7 pb-16 max-w-6xl mx-auto animate-in fade-in duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Personalized Practice &amp; Revision
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Master core computer science topics with AI-generated MCQ tests and comprehensive revision notes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHistoryModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-white border border-slate-200/90 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>View Practice History</span>
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadData}
              className="font-bold underline hover:text-rose-900 cursor-pointer ml-3 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-slate-200/80 shadow-xs relative overflow-hidden flex flex-col justify-center min-h-[220px]">
          <img
            src="/Focused Learning Dashboard Illustration.png"
            alt="Focused Learning Background"
            className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-transparent sm:via-white/70 sm:to-transparent pointer-events-none" />

          <div className="space-y-3 max-w-xl z-10 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100 text-xs font-bold">
              <span>Smart Assessment &amp; Learning</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Sharpen Your Technical Edge with <span className="text-violet-600">AI Assessment</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              Practice timed multiple-choice assessments with instant explanations, or generate concise technical revision notes tailored to your priority interview areas.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const target = document.getElementById('select-practice-topics')
                  if (target) target.scrollIntoView({ behavior: 'smooth' })
                }}
                className="py-3 px-6 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm shadow-violet-500/25 active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>{mode === 'MCQ_TEST' ? 'Configure MCQ Test' : 'Generate Revision Notes'}</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
            <span className="text-xs font-semibold text-slate-400 block">Weak Topics Identified</span>
            <span className="text-2xl font-black text-slate-900 block">
              {loading ? '-' : summary?.weakTopicsIdentified ?? 0}
            </span>
            <span className="text-[11px] text-slate-400 font-medium block">
              From interview evaluations
            </span>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
            <span className="text-xs font-semibold text-slate-400 block">Tests &amp; Notes Completed</span>
            <span className="text-2xl font-black text-slate-900 block">
              {loading ? '-' : summary?.practiceSessionsCompleted ?? 0}
            </span>
            <span className="text-[11px] text-slate-400 font-medium block">
              Practice sessions finished
            </span>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
            <span className="text-xs font-semibold text-slate-400 block">Questions Practiced</span>
            <span className="text-2xl font-black text-slate-900 block">
              {loading ? '-' : summary?.questionsPracticed ?? 0}
            </span>
            <span className="text-[11px] text-slate-400 font-medium block">
              Total questions answered
            </span>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
            <span className="text-xs font-semibold text-slate-400 block">Average Test Score</span>
            <span className="text-2xl font-black text-violet-700 block">
              {loading
                ? '-'
                : summary?.averagePracticeScore !== null && summary?.averagePracticeScore !== undefined
                ? `${Math.round(summary.averagePracticeScore)}%`
                : 'N/A'}
            </span>
            <span className="text-[11px] text-slate-400 font-medium block">
              Across completed tests
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              1. Choose Learning Mode
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Select whether you want to test your knowledge with multiple-choice questions or review structured revision notes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              onClick={() => setMode('MCQ_TEST')}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-4 text-left select-none ${
                mode === 'MCQ_TEST'
                  ? 'border-violet-600 bg-violet-50/40 shadow-xs ring-2 ring-violet-500/20'
                  : 'border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  mode === 'MCQ_TEST' ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="m9 11 3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-slate-900">MCQ Practice Test</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-700">
                    Assessment
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  Answer 10 to 30 multiple-choice questions one at a time with instant submission scorecard, topic accuracy breakdown, and full answer explanations.
                </p>
              </div>
            </div>

            <div
              onClick={() => setMode('REVISION_NOTES')}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-4 text-left select-none ${
                mode === 'REVISION_NOTES'
                  ? 'border-emerald-600 bg-emerald-50/40 shadow-xs ring-2 ring-emerald-500/20'
                  : 'border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  mode === 'REVISION_NOTES' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                  <path d="M6 6h10" />
                  <path d="M6 10h10" />
                  <path d="M6 14h6" />
                </svg>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-slate-900">Revision Notes</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                    Quick Revision
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  Generate structured revision guides with architecture overviews, core concepts, syntax cheat sheets, code snippets, and common pitfalls.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div id="select-practice-topics" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                2. Select Topics
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Target weak areas flagged in previous evaluations or pick from core CS fundamentals.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setHowItWorksOpen(true)}
              className="text-xs font-bold text-violet-600 hover:text-violet-700 inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>How recommendations work</span>
            </button>
          </div>

          <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab('RECOMMENDED')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'RECOMMENDED'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Recommended for You {recommendedTopics.length > 0 && `(${recommendedTopics.length})`}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ALL')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'ALL'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              All Topics
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('CUSTOM')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'CUSTOM'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Custom Topic
            </button>
          </div>

          {activeTab === 'CUSTOM' ? (
            <div className="space-y-4 py-2">
              <form onSubmit={handleAddCustomTopic} className="flex gap-3 max-w-lg">
                <input
                  type="text"
                  value={customTopicInput}
                  onChange={(e) => setCustomTopicInput(e.target.value)}
                  placeholder="e.g. Apache Kafka, Docker & Kubernetes, Redis..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={!customTopicInput.trim()}
                  className="py-2.5 px-5 rounded-xl text-xs sm:text-sm font-bold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                >
                  Add Topic
                </button>
              </form>

              {selectedTopics.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-500 block">Selected Topics:</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedTopics.map((topic) => (
                      <span
                        key={topic}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-violet-50 text-violet-700 border border-violet-200"
                      >
                        <span>{topic}</span>
                        <button
                          type="button"
                          onClick={() => toggleTopic(topic)}
                          className="hover:text-violet-900 cursor-pointer ml-1 text-sm font-bold leading-none"
                          aria-label={`Remove ${topic}`}
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeTab === 'RECOMMENDED' && recommendedTopics.length === 0 ? (
                <div className="col-span-full py-10 text-center space-y-3 bg-slate-50 rounded-2xl p-6 border border-slate-200/60">
                  <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center mx-auto">
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">
                    No weak topics identified yet
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Personalized recommendations become active after your mock interview evaluations are completed. You can choose from the &quot;All Topics&quot; catalog or add custom topics to practice immediately!
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ALL')}
                    className="py-2 px-4 rounded-xl text-xs font-bold text-violet-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Browse All Topics &rarr;
                  </button>
                </div>
              ) : (
                (activeTab === 'RECOMMENDED' ? recommendedTopics : allTopics).map((card) => {
                  const isSelected = selectedTopics.includes(card.topic)
                  return (
                    <div
                      key={card.topic}
                      onClick={() => toggleTopic(card.topic)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer text-left flex flex-col justify-between space-y-3 relative select-none ${
                        isSelected
                          ? 'border-violet-600 bg-violet-50/40 shadow-xs'
                          : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {getTopicIcon(card.topic)}
                          <div className="min-w-0">
                            <span className="text-sm font-bold text-slate-900 block truncate" title={card.topic}>
                              {card.topic}
                            </span>
                            <span className="text-xs text-slate-500 font-medium block">
                              {card.scoreOutOfTen !== null && card.scoreOutOfTen !== undefined
                                ? `Average Score: ${card.scoreOutOfTen}/10`
                                : 'Foundational Topic'}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 mt-0.5">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="w-5 h-5 rounded-md accent-violet-600 text-violet-600 focus:ring-violet-500 cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1 border-t border-slate-100 text-xs">
                        <div className="flex items-center justify-between text-slate-400">
                          <span>
                            {card.interviewsCount > 0
                              ? `Based on ${card.interviewsCount} ${card.interviewsCount === 1 ? 'interview' : 'interviews'}`
                              : 'Ready for assessment'}
                          </span>
                          {card.priority && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                card.priority === 'HIGH'
                                  ? 'bg-rose-100 text-rose-700'
                                  : card.priority === 'NEEDS_IMPROVEMENT'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {card.priorityLabel || card.priority}
                            </span>
                          )}
                        </div>
                        {card.reason && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                            {card.reason}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </div>

        {mode === 'MCQ_TEST' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                3. Test Configuration
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Customize question count, difficulty, and duration. Minimum 10 questions required.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Number of Questions</label>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 15, 20, 30].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        questionCount === count
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Difficulty Level</label>
                <div className="grid grid-cols-4 gap-2">
                  {['EASY', 'MEDIUM', 'HARD', 'MIXED'].map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer capitalize ${
                        difficulty === diff
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {diff.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Test Timer (Optional)</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Off', val: 0 },
                    { label: '15m', val: 15 },
                    { label: '20m', val: 20 },
                    { label: '30m', val: 30 },
                  ].map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => setDurationMinutes(t.val)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        durationMinutes === t.val
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {completedInterviews.length > 0 && (
              <div className="pt-2 border-t border-slate-100 flex items-center gap-3 text-xs">
                <span className="font-semibold text-slate-600 shrink-0">Source Interview (Optional):</span>
                <select
                  value={sourceInterviewId}
                  onChange={(e) => setSourceInterviewId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500 max-w-sm truncate cursor-pointer"
                >
                  <option value="">Any / General Assessment</option>
                  {completedInterviews.map((ci) => (
                    <option key={ci.id} value={ci.id}>
                      {ci.role} (#{ci.id})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {generationError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {generationError}
          </div>
        )}

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Configuration Summary
            </span>
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-700 flex-wrap">
              <span className="text-slate-900 font-bold">
                {mode === 'MCQ_TEST' ? 'MCQ Practice Test' : 'Revision Notes'}
              </span>
              <span>&bull;</span>
              <span>{selectedTopics.length} {selectedTopics.length === 1 ? 'Topic' : 'Topics'} Selected</span>
              {mode === 'MCQ_TEST' && (
                <>
                  <span>&bull;</span>
                  <span>{questionCount} Questions</span>
                  <span>&bull;</span>
                  <span className="capitalize">{difficulty.toLowerCase()} Difficulty</span>
                  {durationMinutes > 0 && (
                    <>
                      <span>&bull;</span>
                      <span>{durationMinutes} Min Timer</span>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={generating || selectedTopics.length === 0}
            onClick={handleGenerate}
            className="py-3.5 px-7 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 transition-all shadow-sm shadow-violet-500/20 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            {generating ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>
                  {mode === 'MCQ_TEST' ? 'Generating MCQ Test...' : 'Generating Revision Notes...'}
                </span>
              </>
            ) : (
              <>
                <span>{mode === 'MCQ_TEST' ? 'Generate MCQ Test' : 'Generate Revision Notes'}</span>
                <span>&rarr;</span>
              </>
            )}
          </button>
        </div>
      </div>

      <PracticeHistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        onNavigate={onNavigate}
      />

      {howItWorksOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                How Weak Topic Recommendations Work
              </h3>
              <button
                type="button"
                onClick={() => setHowItWorksOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  1
                </div>
                <p>
                  <strong>Historical Scoring:</strong> We analyze your past evaluated mock interview answers and map performance to technical concepts.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  2
                </div>
                <p>
                  <strong>High Priority (&lt; 50%):</strong> Topics where average score is below 50% are highlighted first for focused reinforcement.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  3
                </div>
                <p>
                  <strong>Needs Improvement (50% - 70%):</strong> Topics with intermediate performance where deeper conceptual mastery and edge case handling are needed.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setHowItWorksOpen(false)}
                className="py-2 px-5 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 transition-colors cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  )
}
