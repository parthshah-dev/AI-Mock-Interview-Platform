import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function startInterview(payload) {
  const body = {
    resumeId: Number(payload.resumeId),
    jobDescriptionId: Number(payload.jobDescriptionId),
    matchReportId: Number(payload.matchReportId),
    role: String(payload.role || '').trim(),
    difficulty: payload.difficulty,
    interviewType: payload.interviewType,
    questionCount: Number(payload.questionCount || 10),
  }

  const result = await authFetch(`${API_BASE_URL}/api/interviews/start`, {
    method: 'POST',
    body: JSON.stringify(body),
  })

  return result?.data
}

export async function getInterviewSession(sessionId) {
  const result = await authFetch(`${API_BASE_URL}/api/interviews/${sessionId}`, {
    method: 'GET',
  })
  return result?.data
}

export async function submitTurn(sessionId, payload) {
  const result = await authFetch(`${API_BASE_URL}/api/interviews/${sessionId}/turns`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return result?.data
}

export async function abandonInterview(sessionId) {
  const result = await authFetch(`${API_BASE_URL}/api/interviews/${sessionId}/abandon`, {
    method: 'POST',
  })
  return result?.data
}

export async function fetchMockUsage() {
  const result = await authFetch(`${API_BASE_URL}/api/usage/mocks`, {
    method: 'GET',
  })
  return result?.data
}
