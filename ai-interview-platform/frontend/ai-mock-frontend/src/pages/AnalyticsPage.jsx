import { useState, useEffect, useCallback, useRef } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import AnalyticsBanner from '../components/analytics/AnalyticsBanner'
import KeyInsightsCard from '../components/analytics/KeyInsightsCard'
import OverallPerformanceCard from '../components/analytics/OverallPerformanceCard'
import DimensionPerformanceCard from '../components/analytics/DimensionPerformanceCard'
import RadarComparisonCard from '../components/analytics/RadarComparisonCard'
import TopicPerformanceChart from '../components/analytics/TopicPerformanceChart'
import PerformanceTrendChart from '../components/analytics/PerformanceTrendChart'
import RecentReportsCard from '../components/analytics/RecentReportsCard'
import UpcomingActionsCard from '../components/analytics/UpcomingActionsCard'
import InterviewHistoryTable from '../components/analytics/InterviewHistoryTable'
import PendingEvaluationsAlert from '../components/analytics/PendingEvaluationsAlert'
import { fetchUserAnalytics, fetchPracticeHistory, exportAnalyticsToCsv } from '../services/analyticsService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

const TIME_RANGES = [
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last 3 Months', value: '3m' },
  { label: 'Last 6 Months', value: '6m' },
  { label: 'All Time', value: 'all' },
]

export default function AnalyticsPage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [timeRange, setTimeRange] = useState('3m')
  const [data, setData] = useState(null)
  const [practiceHistory, setPracticeHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const activeRequestRef = useRef(0)
  const historyTableRef = useRef(null)

  const loadData = useCallback(async (selectedRange = timeRange, isBackgroundRefresh = false) => {
    const token = await getValidAccessToken()
    if (!token) {
      clearAuthTokens()
      if (onNavigate) {
        onNavigate('/login')
      } else {
        window.history.pushState({}, '', '/login')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
      return
    }

    const requestId = ++activeRequestRef.current

    if (isBackgroundRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)

    try {
      const [userData, analyticsData, practiceData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        fetchUserAnalytics(selectedRange),
        fetchPracticeHistory().catch(() => []),
      ])

      if (requestId === activeRequestRef.current) {
        if (userData) setUser(userData)
        setData(analyticsData)
        setPracticeHistory(practiceData || [])
      }
    } catch (err) {
      if (requestId === activeRequestRef.current) {
        if (err?.status === 401) {
          clearAuthTokens()
          if (onNavigate) onNavigate('/login')
          return
        }
        setError(err.message || 'Unable to load analytics data. Please check your connection and try again.')
      }
    } finally {
      if (requestId === activeRequestRef.current) {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [timeRange, onNavigate])

  useEffect(() => {
    loadData(timeRange)
  }, [timeRange, loadData])

  const handleRangeChange = (newRange) => {
    setTimeRange(newRange)
  }

  const handleExport = () => {
    exportAnalyticsToCsv(data, practiceHistory, timeRange)
  }

  const handleScrollToHistory = () => {
    if (historyTableRef.current) {
      historyTableRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const recentReports = data?.interviewHistory || []
  const summary = data?.summary || null
  const pendingInterviews = summary?.pendingInterviews ?? 0
  const pendingEvaluations = summary?.pendingEvaluations ?? 0
  const recommendations = data?.improvementRecommendations || []
  const weakTopics = recommendations.map((r) => r.topic)

  return (
    <AuthenticatedLayout
      currentPath="/analytics"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6 sm:space-y-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Track your progress, understand your strengths and weaknesses, and improve with data-driven insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              disabled={loading || !data}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 active:scale-98 transition-all shadow-2xs cursor-pointer disabled:opacity-40"
            >
              <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Export Report</span>
            </button>

            <div className="relative">
              <select
                value={timeRange}
                onChange={(e) => handleRangeChange(e.target.value)}
                disabled={loading}
                className="appearance-none pl-8 pr-8 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-500/20 shadow-2xs cursor-pointer disabled:opacity-40"
              >
                {TIME_RANGES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-rose-600 shrink-0 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadData(timeRange)}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <PendingEvaluationsAlert
          pendingInterviews={pendingInterviews}
          pendingEvaluations={pendingEvaluations}
          onRefresh={() => loadData(timeRange, true)}
          isRefreshing={refreshing}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 min-w-0">
            <AnalyticsBanner />
          </div>
          <div className="lg:col-span-4 min-w-0">
            <KeyInsightsCard
              insights={data?.keyInsights || []}
              isLoading={loading}
              onNavigate={onNavigate}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          <div className="min-w-0">
            <OverallPerformanceCard
              summary={summary}
              isLoading={loading}
            />
          </div>
          <div className="min-w-0">
            <DimensionPerformanceCard
              scoreBreakdown={data?.scoreBreakdown}
              isLoading={loading}
            />
          </div>
          <div className="md:col-span-2 lg:col-span-1 min-w-0">
            <RadarComparisonCard
              scoreBreakdown={data?.scoreBreakdown}
              topicPerformance={data?.topicPerformance || []}
              isLoading={loading}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6 min-w-0">
            <TopicPerformanceChart
              topicPerformance={data?.topicPerformance || []}
              isLoading={loading}
            />
            <PerformanceTrendChart
              performanceTrend={data?.performanceTrend || []}
              isLoading={loading}
            />
          </div>

          <div className="lg:col-span-4 space-y-6 min-w-0">
            <RecentReportsCard
              recentReports={recentReports}
              onNavigate={onNavigate}
              onScrollToHistory={handleScrollToHistory}
              isLoading={loading}
            />
            <UpcomingActionsCard
              pendingCount={pendingInterviews}
              weakTopics={weakTopics}
              onNavigate={onNavigate}
              onRefresh={() => loadData(timeRange, true)}
            />
          </div>
        </div>

        <div ref={historyTableRef}>
          <InterviewHistoryTable
            interviewHistory={data?.interviewHistory || []}
            practiceHistory={practiceHistory}
            onNavigate={onNavigate}
            isLoading={loading}
          />
        </div>
      </div>
    </AuthenticatedLayout>
  )
}
