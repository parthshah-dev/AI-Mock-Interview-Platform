import { getAccessToken } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

async function authFetch(url, options = {}) {
  const token = getAccessToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(url, { ...options, headers })
  if (response.status === 401) {
    const error = new Error('Session expired')
    error.status = 401
    throw error
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`)
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}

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
