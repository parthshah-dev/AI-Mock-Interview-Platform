import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function fetchAiProviderConfig() {
  const res = await authFetch(`${API_BASE_URL}/api/settings/ai-provider`)
  return res?.data || null
}

export async function saveGeminiApiKey(apiKey) {
  const res = await authFetch(`${API_BASE_URL}/api/settings/ai-provider/gemini`, {
    method: 'PUT',
    body: JSON.stringify({ apiKey: apiKey.trim() }),
  })
  return res?.data || null
}

export async function deleteGeminiApiKey() {
  const res = await authFetch(`${API_BASE_URL}/api/settings/ai-provider/gemini`, {
    method: 'DELETE',
  })
  return res?.data || null
}

export async function fetchMockUsage() {
  const res = await authFetch(`${API_BASE_URL}/api/usage/mocks`)
  return res?.data || null
}
