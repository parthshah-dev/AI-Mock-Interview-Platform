const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const TOKEN_KEY = 'prepbuddy_access_token'
const REFRESH_KEY = 'prepbuddy_refresh_token'
const USER_KEY = 'prepbuddy_user_email'

export function saveAuthTokens(data, email = '') {
  if (data?.accessToken) {
    localStorage.setItem(TOKEN_KEY, data.accessToken)
  }
  if (data?.refreshToken) {
    localStorage.setItem(REFRESH_KEY, data.refreshToken)
  }
  if (email) {
    localStorage.setItem(USER_KEY, email)
  }
}

export function getAccessToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY)
}

export function getUserEmail() {
  return localStorage.getItem(USER_KEY) || ''
}

export function parseJwt(token) {
  if (!token || typeof token !== 'string') return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4 !== 0) {
      base64 += '='
    }
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export function isTokenExpired(token, bufferSeconds = 5) {
  const payload = parseJwt(token)
  if (!payload || typeof payload.exp !== 'number') {
    return true
  }
  return payload.exp * 1000 <= Date.now() + bufferSeconds * 1000
}

export function clearAuthTokens() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isAuthenticated() {
  const token = getAccessToken()
  if (!token) return false
  return !isTokenExpired(token)
}

let refreshPromise = null

export async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    clearAuthTokens()
    return null
  }

  if (refreshPromise) {
    return refreshPromise
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      if (!response.ok) {
        clearAuthTokens()
        return null
      }

      const result = await response.json().catch(() => null)
      if (result?.data?.accessToken) {
        saveAuthTokens(result.data)
        return result.data.accessToken
      }

      clearAuthTokens()
      return null
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export async function getValidAccessToken() {
  const token = getAccessToken()
  if (!token) return null

  if (!isTokenExpired(token, 10)) {
    return token
  }

  const refreshToken = getRefreshToken()
  if (refreshToken) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      return newToken
    }
  }

  clearAuthTokens()
  return null
}

export async function authFetch(url, options = {}) {
  let token = await getValidAccessToken()
  if (!token) {
    clearAuthTokens()
    const error = new Error('Session expired')
    error.status = 401
    throw error
  }

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData

  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${token}`,
    ...options.headers,
  }

  let response = await fetch(url, { ...options, headers })

  if (response.status === 401) {
    const refreshedToken = await refreshAccessToken()
    if (refreshedToken) {
      const retryHeaders = {
        ...headers,
        Authorization: `Bearer ${refreshedToken}`,
      }
      response = await fetch(url, { ...options, headers: retryHeaders })
    }
  }

  if (response.status === 401) {
    clearAuthTokens()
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

export async function registerUser({ name, email, password }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      }),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage =
        result?.message || (response.status === 400 ? 'Validation error' : 'Registration failed. Please try again.')
      const fieldErrors = result?.data && typeof result.data === 'object' ? result.data : null

      const error = new Error(errorMessage)
      error.status = response.status
      error.fieldErrors = fieldErrors
      throw error
    }

    return result
  } catch (err) {
    if (err.name === 'TypeError' && err.message?.includes('fetch')) {
      const networkError = new Error('Unable to connect to the server. Please check your internet connection.')
      networkError.status = 0
      throw networkError
    }
    throw err
  }
}

export async function loginUser({ email, password }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage =
        result?.message || (response.status === 401 ? 'Invalid email or password' : 'Login failed. Please try again.')
      const fieldErrors = result?.data && typeof result.data === 'object' ? result.data : null

      const error = new Error(errorMessage)
      error.status = response.status
      error.fieldErrors = fieldErrors
      throw error
    }

    return result
  } catch (err) {
    if (err.name === 'TypeError' && err.message?.includes('fetch')) {
      const networkError = new Error('Unable to connect to the server. Please check your internet connection.')
      networkError.status = 0
      throw networkError
    }
    throw err
  }
}

export async function verifyEmailUser({ email, otp }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/verify-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      }),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage =
        result?.message || (response.status === 400 ? 'Invalid OTP. Please try again.' : 'Verification failed. Please try again.')
      const fieldErrors = result?.data && typeof result.data === 'object' ? result.data : null

      const error = new Error(errorMessage)
      error.status = response.status
      error.fieldErrors = fieldErrors
      throw error
    }

    return result
  } catch (err) {
    if (err.name === 'TypeError' && err.message?.includes('fetch')) {
      const networkError = new Error('Unable to connect to the server. Please check your internet connection.')
      networkError.status = 0
      throw networkError
    }
    throw err
  }
}

export async function resendOtpUser({ email }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/resend-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
      }),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage = result?.message || 'Failed to resend code. Please try again.'
      const error = new Error(errorMessage)
      error.status = response.status
      throw error
    }

    return result
  } catch (err) {
    if (err.name === 'TypeError' && err.message?.includes('fetch')) {
      const networkError = new Error('Unable to connect to the server. Please check your internet connection.')
      networkError.status = 0
      throw networkError
    }
    throw err
  }
}

export async function logoutUser() {
  const token = getAccessToken()
  try {
    if (token) {
      await fetch(`${API_BASE_URL}/api/interviews/abandon-active`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => null)
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => null)
    }
  } finally {
    clearAuthTokens()
  }
}

export async function requestForgotPasswordOtp({ email }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
      }),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage = result?.message || 'Failed to request password reset code. Please try again.'
      const error = new Error(errorMessage)
      error.status = response.status
      throw error
    }

    return result
  } catch (err) {
    if (err.name === 'TypeError' && err.message?.includes('fetch')) {
      const networkError = new Error('Unable to connect to the server. Please check your internet connection.')
      networkError.status = 0
      throw networkError
    }
    throw err
  }
}

export async function verifyResetOtp({ email, otp }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/verify-reset-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      }),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage = result?.message || 'Invalid or expired OTP. Please try again.'
      const error = new Error(errorMessage)
      error.status = response.status
      throw error
    }

    return result
  } catch (err) {
    if (err.name === 'TypeError' && err.message?.includes('fetch')) {
      const networkError = new Error('Unable to connect to the server. Please check your internet connection.')
      networkError.status = 0
      throw networkError
    }
    throw err
  }
}

export async function resetPasswordWithToken({ resetToken, newPassword }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        resetToken: resetToken.trim(),
        newPassword,
      }),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage = result?.message || 'Failed to update password. Please try again.'
      const error = new Error(errorMessage)
      error.status = response.status
      throw error
    }

    return result
  } catch (err) {
    if (err.name === 'TypeError' && err.message?.includes('fetch')) {
      const networkError = new Error('Unable to connect to the server. Please check your internet connection.')
      networkError.status = 0
      throw networkError
    }
    throw err
  }
}
