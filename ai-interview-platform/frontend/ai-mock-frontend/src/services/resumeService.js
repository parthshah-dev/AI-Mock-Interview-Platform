import { getAccessToken } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
const RESUME_FILENAMES_KEY = 'prepbuddy_resume_filenames'

export function getStoredResumeFilename(id) {
  try {
    const map = JSON.parse(localStorage.getItem(RESUME_FILENAMES_KEY) || '{}')
    return map[id] || null
  } catch {
    return null
  }
}

export function saveStoredResumeFilename(id, filename) {
  try {
    const map = JSON.parse(localStorage.getItem(RESUME_FILENAMES_KEY) || '{}')
    map[id] = filename
    localStorage.setItem(RESUME_FILENAMES_KEY, JSON.stringify(map))
  } catch {}
}

export function removeStoredResumeFilename(id) {
  try {
    const map = JSON.parse(localStorage.getItem(RESUME_FILENAMES_KEY) || '{}')
    delete map[id]
    localStorage.setItem(RESUME_FILENAMES_KEY, JSON.stringify(map))
  } catch {}
}

export function resolveResumeDisplayName(resume) {
  if (!resume) return 'Resume.pdf'
  const storedName = getStoredResumeFilename(resume.id)
  if (storedName) return storedName

  if (Array.isArray(resume.experience) && resume.experience.length > 0 && resume.experience[0]?.jobTitle) {
    const cleanRole = resume.experience[0].jobTitle
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
    return `${cleanRole}_Resume.pdf`
  }

  return `Resume_${resume.id}.pdf`
}

async function authHeaders() {
  const token = getAccessToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function uploadResume(file) {
  const token = getAccessToken()
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE_URL}/api/resumes`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  })

  if (response.status === 401) {
    const err = new Error('Session expired')
    err.status = 401
    throw err
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const message = result?.message || (response.status === 400 ? 'Invalid PDF file or extraction error' : 'Upload failed')
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  if (result?.data?.id && file?.name) {
    saveStoredResumeFilename(result.data.id, file.name)
  }

  return result?.data
}

export async function getAllResumes() {
  const headers = await authHeaders()
  const response = await fetch(`${API_BASE_URL}/api/resumes`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  })

  if (response.status === 401) {
    const err = new Error('Session expired')
    err.status = 401
    throw err
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(result?.message || 'Failed to fetch resumes')
    error.status = response.status
    throw error
  }

  return result?.data || []
}

export async function getResumeById(id) {
  const headers = await authHeaders()
  const response = await fetch(`${API_BASE_URL}/api/resumes/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  })

  if (response.status === 401) {
    const err = new Error('Session expired')
    err.status = 401
    throw err
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(result?.message || 'Resume not found')
    error.status = response.status
    throw error
  }

  return result?.data
}

export async function deleteResume(id) {
  const headers = await authHeaders()
  const response = await fetch(`${API_BASE_URL}/api/resumes/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  })

  if (response.status === 401) {
    const err = new Error('Session expired')
    err.status = 401
    throw err
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(result?.message || 'Failed to delete resume')
    error.status = response.status
    throw error
  }

  removeStoredResumeFilename(id)
  return true
}
