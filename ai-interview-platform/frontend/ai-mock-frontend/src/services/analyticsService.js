import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function fetchUserAnalytics(range = 'all') {
  const query = range && range !== 'all' ? `?range=${encodeURIComponent(range)}` : ''
  const res = await authFetch(`${API_BASE_URL}/api/analytics/me${query}`)
  return res?.data || null
}

export async function fetchPracticeHistory() {
  const res = await authFetch(`${API_BASE_URL}/api/practice/history`)
  return res?.data || []
}

export function exportAnalyticsToCsv(data, practiceHistory = [], range = 'all') {
  if (!data) return

  const rows = []

  rows.push(['PREPAI PERFORMANCE ANALYTICS REPORT'])
  rows.push(['Generated At', new Date().toISOString()])
  rows.push(['Date Range Filter', range])
  rows.push([])

  rows.push(['OVERVIEW METRICS'])
  rows.push(['Metric', 'Value'])
  const summary = data.summary || {}
  rows.push(['Total Interviews', summary.totalInterviews ?? 0])
  rows.push(['Completed Interviews', summary.completedInterviews ?? 0])
  rows.push(['In Progress Interviews', summary.inProgressInterviews ?? 0])
  rows.push(['Abandoned Interviews', summary.abandonedInterviews ?? 0])
  rows.push(['Evaluations Pending', summary.pendingInterviews ?? 0])
  rows.push(['Pending Questions', summary.pendingEvaluations ?? 0])
  rows.push(['Evaluated Questions', summary.evaluatedQuestions ?? 0])
  rows.push(['Average Score (out of 10)', summary.averageScore != null ? (summary.averageScore / 10).toFixed(1) : 'N/A'])
  rows.push(['Best Score (out of 10)', summary.bestScore != null ? (summary.bestScore / 10).toFixed(1) : 'N/A'])
  rows.push(['Latest Score (out of 10)', summary.latestScore != null ? (summary.latestScore / 10).toFixed(1) : 'N/A'])
  rows.push([])

  rows.push(['PERFORMANCE BY DIMENSION'])
  rows.push(['Dimension', 'Score (out of 10)'])
  const sb = data.scoreBreakdown || {}
  rows.push(['Technical Accuracy', sb.technicalAccuracy != null ? (sb.technicalAccuracy / 10).toFixed(1) : 'N/A'])
  rows.push(['Completeness', sb.completeness != null ? (sb.completeness / 10).toFixed(1) : 'N/A'])
  rows.push(['Communication', sb.communication != null ? (sb.communication / 10).toFixed(1) : 'N/A'])
  rows.push(['Relevance', sb.relevance != null ? (sb.relevance / 10).toFixed(1) : 'N/A'])
  rows.push([])

  rows.push(['TOPIC PERFORMANCE'])
  rows.push(['Topic', 'Score (out of 10)', 'Questions Evaluated', 'Performance Level'])
  if (Array.isArray(data.topicPerformance) && data.topicPerformance.length > 0) {
    data.topicPerformance.forEach((t) => {
      rows.push([
        t.topic,
        t.score != null ? (t.score / 10).toFixed(1) : 'N/A',
        t.questionCount ?? 0,
        t.performanceLevel ?? 'N/A',
      ])
    })
  } else {
    rows.push(['No topic data available', '', '', ''])
  }
  rows.push([])

  rows.push(['PERFORMANCE TREND'])
  rows.push(['Date', 'Role / Title', 'Score (out of 10)'])
  if (Array.isArray(data.performanceTrend) && data.performanceTrend.length > 0) {
    data.performanceTrend.forEach((pt) => {
      rows.push([
        pt.date ?? 'N/A',
        pt.role ?? 'Mock Interview',
        pt.score != null ? (pt.score / 10).toFixed(1) : 'N/A',
      ])
    })
  } else {
    rows.push(['No historical trend data', '', ''])
  }
  rows.push([])

  rows.push(['INTERVIEW & PRACTICE HISTORY'])
  rows.push(['Date', 'Type', 'Title / Role', 'Duration', 'Score (out of 10)', 'Status'])
  if (Array.isArray(data.interviewHistory)) {
    data.interviewHistory.forEach((ih) => {
      const typeLabel = ih.interviewType === 'PROJECT_DEFENSE' ? 'Project Defense' : 'Mock Interview'
      const title = ih.projectName ? `${ih.role || 'Project Defense'} - ${ih.projectName}` : (ih.role || 'Mock Interview')
      const duration = ih.durationSeconds != null ? `${Math.floor(ih.durationSeconds / 60)}m ${ih.durationSeconds % 60}s` : '-'
      const score = ih.overallScore != null ? (ih.overallScore / 10).toFixed(1) : '-'
      const status = ih.hasPendingEvaluation ? 'Evaluation Pending' : (ih.status || 'Completed')
      const date = ih.date ? new Date(ih.date).toLocaleDateString() : 'N/A'
      rows.push([date, typeLabel, title, duration, score, status])
    })
  }
  if (Array.isArray(practiceHistory)) {
    practiceHistory.forEach((ph) => {
      const title = `${ph.topic || 'Practice'} (${ph.questionCount || 10} Qs)`
      const score = ph.overallScore != null ? (ph.overallScore / 10).toFixed(1) : '-'
      const date = ph.createdAt ? new Date(ph.createdAt).toLocaleDateString() : 'N/A'
      rows.push([date, 'Practice Session', title, '-', score, ph.status || 'Completed'])
    })
  }

  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => {
          const str = cell == null ? '' : String(cell)
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`
          }
          return str
        })
        .join(',')
    )
    .join('\r\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `PrepAI_Analytics_${range}_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
