import { authFetch } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function fetchUserProfile() {
  const res = await authFetch(`${API_BASE_URL}/api/users/me`)
  return res?.data || null
}

export async function updateUserProfile({ name }) {
  try {
    const res = await authFetch(`${API_BASE_URL}/api/users/me`, {
      method: 'PUT',
      body: JSON.stringify({ name: name.trim() }),
    })
    return res?.data || null
  } catch (err) {
    if (err.data?.data && typeof err.data.data === 'object') {
      err.fieldErrors = err.data.data
    }
    throw err
  }
}

export async function deleteUserAccount() {
  const res = await authFetch(`${API_BASE_URL}/api/users/me`, {
    method: 'DELETE',
  })
  return res?.data || null
}
