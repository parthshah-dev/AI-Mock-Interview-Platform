import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function startInterview(payload) {
  const body = {
    resumeId: Number(payload.resumeId),
    jobDescriptionId: payload.jobDescriptionId ? Number(payload.jobDescriptionId) : null,
    matchReportId: payload.matchReportId ? Number(payload.matchReportId) : null,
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

export async function abandonActiveInterviews() {
  const result = await authFetch(`${API_BASE_URL}/api/interviews/abandon-active`, {
    method: 'POST',
  })
  return result?.data
}

export async function submitAudioAnswer(sessionId, audioBlob, turnNumber) {
  const formData = new FormData()
  const mimeType = audioBlob.type || 'audio/webm'
  const ext = mimeType.includes('mp4') ? 'mp4' : mimeType.includes('wav') ? 'wav' : 'webm'
  formData.append('audio', audioBlob, `answer-turn-${turnNumber || 1}.${ext}`)
  if (turnNumber !== undefined && turnNumber !== null) {
    formData.append('turnNumber', turnNumber)
  }

  const result = await authFetch(`${API_BASE_URL}/api/interviews/${sessionId}/audio-answer`, {
    method: 'POST',
    body: formData,
  })
  return result?.data
}

export async function getInterviewReport(sessionId) {
  const result = await authFetch(`${API_BASE_URL}/api/interviews/${sessionId}/report`, {
    method: 'GET',
  })
  return result?.data
}

export async function fetchMockUsage() {
  const result = await authFetch(`${API_BASE_URL}/api/usage/mocks`, {
    method: 'GET',
  })
  return result?.data
}

export async function getProjectDefenseProjects() {
  const result = await authFetch(`${API_BASE_URL}/api/interviews/project-defense/projects`, {
    method: 'GET',
  })
  return result?.data || []
}

export async function startProjectDefense(payload) {
  const body = {
    resumeId: Number(payload.resumeId),
    projectId: Number(payload.projectId),
    difficulty: payload.difficulty,
    questionCount: Number(payload.questionCount || 10),
  }

  const result = await authFetch(`${API_BASE_URL}/api/interviews/project-defense/start`, {
    method: 'POST',
    body: JSON.stringify(body),
  })

  return result?.data
}

