import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function analyzeJobDescription(jobDescriptionText) {
  const result = await authFetch(`${API_BASE_URL}/api/jobs/analyze`, {
    method: 'POST',
    body: JSON.stringify({
      jobDescription: jobDescriptionText.trim(),
    }),
  })

  return result?.data
}

export async function getAllJobDescriptions() {
  const result = await authFetch(`${API_BASE_URL}/api/jobs`, {
    method: 'GET',
  })

  return result?.data || []
}

export async function getJobDescriptionById(id) {
  const result = await authFetch(`${API_BASE_URL}/api/jobs/${id}`, {
    method: 'GET',
  })

  return result?.data
}

export async function getAllMatches() {
  try {
    const result = await authFetch(`${API_BASE_URL}/api/matches`, {
      method: 'GET',
    })

    return result?.data || []
  } catch {
    return []
  }
}
