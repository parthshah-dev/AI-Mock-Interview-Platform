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

export function clearAuthTokens() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem(TOKEN_KEY))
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
