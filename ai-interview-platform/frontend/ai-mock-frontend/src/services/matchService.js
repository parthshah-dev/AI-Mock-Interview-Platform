import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function createMatch({ resumeId, jobDescriptionId }) {
  const result = await authFetch(`${API_BASE_URL}/api/matches`, {
    method: 'POST',
    body: JSON.stringify({
      resumeId: Number(resumeId),
      jobDescriptionId: Number(jobDescriptionId),
    }),
  })

  return result?.data
}

export async function getAllMatches() {
  const result = await authFetch(`${API_BASE_URL}/api/matches`, {
    method: 'GET',
  })

  return result?.data || []
}

export async function getMatchById(id) {
  const result = await authFetch(`${API_BASE_URL}/api/matches/${id}`, {
    method: 'GET',
  })

  return result?.data
}
