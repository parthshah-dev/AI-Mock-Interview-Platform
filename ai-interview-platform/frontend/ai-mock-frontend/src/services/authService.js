const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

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
