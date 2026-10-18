import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function getPracticeDashboard() {
  const result = await authFetch(`${API_BASE_URL}/api/practice/dashboard`, {
    method: 'GET',
  })
  return result?.data
}

export async function generatePracticeSession(payload) {
  const body = {
    topics: Array.isArray(payload.topics) ? payload.topics : [payload.topic].filter(Boolean),
    topic: payload.topic || (Array.isArray(payload.topics) ? payload.topics.join(', ') : ''),
    mode: payload.mode || 'MCQ_TEST',
    difficulty: payload.difficulty || 'MIXED',
    questionCount: Number(payload.questionCount || 10),
    durationMinutes: payload.durationMinutes ? Number(payload.durationMinutes) : null,
    sourceInterviewId: payload.sourceInterviewId ? Number(payload.sourceInterviewId) : null,
  }

  const result = await authFetch(`${API_BASE_URL}/api/practice/generate`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return result?.data
}

export async function getPracticeSession(practiceId) {
  const result = await authFetch(`${API_BASE_URL}/api/practice/${practiceId}`, {
    method: 'GET',
  })
  return result?.data
}

export async function savePracticeAnswer(practiceId, questionId, selectedOption) {
  const body = {
    selectedOption: selectedOption || null,
  }

  const result = await authFetch(`${API_BASE_URL}/api/practice/${practiceId}/answers/${questionId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
  return result?.data
}

export async function submitPracticeTest(practiceId, timeTakenSeconds) {
  const body = {
    timeTakenSeconds: timeTakenSeconds != null ? Number(timeTakenSeconds) : null,
  }

  const result = await authFetch(`${API_BASE_URL}/api/practice/${practiceId}/submit`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return result?.data
}

export async function getPracticeResult(practiceId) {
  const result = await authFetch(`${API_BASE_URL}/api/practice/${practiceId}/result`, {
    method: 'GET',
  })
  return result?.data
}

export async function endPracticeSession(practiceId) {
  const result = await authFetch(`${API_BASE_URL}/api/practice/${practiceId}/end`, {
    method: 'POST',
  })
  return result?.data
}

export async function getPracticeHistory() {
  const result = await authFetch(`${API_BASE_URL}/api/practice/history`, {
    method: 'GET',
  })
  return result?.data || []
}
