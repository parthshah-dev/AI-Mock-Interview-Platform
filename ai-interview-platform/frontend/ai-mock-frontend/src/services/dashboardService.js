import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function fetchCurrentUser() {
  const res = await authFetch(`${API_BASE_URL}/api/users/me`)
  return res?.data || null
}

export async function fetchUserAnalytics() {
  const res = await authFetch(`${API_BASE_URL}/api/analytics/me`)
  return res?.data || null
}

export async function fetchPracticeHistory() {
  const res = await authFetch(`${API_BASE_URL}/api/practice/history`)
  return res?.data || []
}

export async function fetchResumes() {
  const res = await authFetch(`${API_BASE_URL}/api/resumes`)
  return res?.data || []
}

export async function fetchMockUsage() {
  const res = await authFetch(`${API_BASE_URL}/api/usage/mocks`)
  return res?.data || null
}

export async function fetchDashboardData() {
  const [userResult, analyticsResult, practiceResult, resumesResult, usageResult] = await Promise.allSettled([
    fetchCurrentUser(),
    fetchUserAnalytics(),
    fetchPracticeHistory(),
    fetchResumes(),
    fetchMockUsage(),
  ])

  // If user or analytics endpoint failed due to 401 session expired, propagate the error
  if (
    (userResult.status === 'rejected' && userResult.reason?.status === 401) ||
    (analyticsResult.status === 'rejected' && analyticsResult.reason?.status === 401)
  ) {
    const error = new Error('Session expired')
    error.status = 401
    throw error
  }

  return {
    user: userResult.status === 'fulfilled' ? userResult.value : null,
    analytics: analyticsResult.status === 'fulfilled' ? analyticsResult.value : null,
    practiceHistory: practiceResult.status === 'fulfilled' ? practiceResult.value : [],
    resumes: resumesResult.status === 'fulfilled' ? resumesResult.value : [],
    usage: usageResult.status === 'fulfilled' ? usageResult.value : null,
    errors: {
      user: userResult.status === 'rejected' ? userResult.reason : null,
      analytics: analyticsResult.status === 'rejected' ? analyticsResult.reason : null,
      practice: practiceResult.status === 'rejected' ? practiceResult.reason : null,
      resumes: resumesResult.status === 'rejected' ? resumesResult.reason : null,
      usage: usageResult.status === 'rejected' ? usageResult.reason : null,
    },
  }
}
