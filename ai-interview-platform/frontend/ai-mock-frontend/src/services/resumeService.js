import { authFetch } from './authService'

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

export async function uploadResume(file) {
  const formData = new FormData()
  formData.append('file', file)

  const result = await authFetch(`${API_BASE_URL}/api/resumes`, {
    method: 'POST',
    body: formData,
  })

  if (result?.data?.id && file?.name) {
    saveStoredResumeFilename(result.data.id, file.name)
  }

  return result?.data
}

export async function getAllResumes() {
  const result = await authFetch(`${API_BASE_URL}/api/resumes`, {
    method: 'GET',
  })
  return result?.data || []
}

export async function getResumeById(id) {
  const result = await authFetch(`${API_BASE_URL}/api/resumes/${id}`, {
    method: 'GET',
  })
  return result?.data
}

export async function deleteResume(id) {
  await authFetch(`${API_BASE_URL}/api/resumes/${id}`, {
    method: 'DELETE',
  })
  removeStoredResumeFilename(id)
  return true
}
