import { useState, useEffect } from 'react'
import {
  loginUser,
  saveAuthTokens,
  isAuthenticated,
  clearAuthTokens,
  getAccessToken,
  isTokenExpired,
} from '../services/authService'

export default function LoginPage({ onNavigate }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requiresVerification, setRequiresVerification] = useState(false)

  useEffect(() => {
    if (isAuthenticated()) {
      if (onNavigate) {
        onNavigate('/dashboard')
      } else {
        window.history.pushState({}, '', '/dashboard')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } else {
      const token = getAccessToken()
      if (token && isTokenExpired(token)) {
        clearAuthTokens()
      }
    }
  }, [onNavigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (generalError) {
      setGeneralError('')
      setRequiresVerification(false)
    }
  }

  const validateForm = () => {
    const newErrors = {}
    const trimmedEmail = formData.email.trim()

    if (!trimmedEmail) {
      newErrors.email = 'Email address is required'
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(trimmedEmail)) {
        newErrors.email = 'Please enter a valid email address'
      }
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setGeneralError('')
    setRequiresVerification(false)

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      const result = await loginUser({
        email: formData.email,
        password: formData.password,
      })

      if (result?.data) {
        saveAuthTokens(result.data, formData.email.trim().toLowerCase())
      }

      if (onNavigate) {
        onNavigate('/dashboard')
      } else {
        window.history.pushState({}, '', '/dashboard')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } catch (err) {
      const msg = err.message || 'Login failed. Please try again.'
      if (err.fieldErrors) {
        setErrors(err.fieldErrors)
      } else {
        setGeneralError(msg)
        if (msg.toLowerCase().includes('verify your email')) {
          setRequiresVerification(true)
        }
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8F9FF] via-[#F4F3FF] to-[#FAF8FF] flex flex-col items-center px-4 py-8 sm:py-12 relative overflow-y-auto font-sans">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-violet-200/40 via-purple-100/30 to-indigo-100/30 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-[430px] bg-white rounded-3xl border border-[#EDE9FE] shadow-2xl shadow-violet-500/5 p-7 sm:p-9 relative z-10 transition-all duration-200 my-auto">
        <div className="flex flex-col items-center text-center mb-6">
          <a
            href="/"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/')
              }
            }}
            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-xl bg-[#0B1025] border border-violet-500/20 shadow-sm mb-4 hover:scale-105 transition-transform"
          >
            <img src="/logo.png" alt="PrepBuddy" className="h-7 w-auto object-contain" />
          </a>

          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#111827] tracking-tight mb-1.5">
            Welcome Back
          </h1>
          <p className="text-sm text-[#64748B]">
            Sign in to continue your interview preparation journey.
          </p>
        </div>

        {generalError && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex flex-col gap-2 animate-in fade-in duration-200">
            <div className="flex items-start gap-2.5">
              <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{generalError}</span>
            </div>
            {requiresVerification && (
              <button
                type="button"
                onClick={() => {
                  sessionStorage.setItem('prepbuddy_pending_email', formData.email.trim())
                  if (onNavigate) {
                    onNavigate('/verify-email', { email: formData.email.trim() })
                  } else {
                    window.history.pushState({ email: formData.email.trim() }, '', '/verify-email')
                    window.dispatchEvent(new PopStateEvent('popstate'))
                  }
                }}
                className="self-start ml-6.5 text-xs font-semibold text-[#6545FF] hover:text-[#5839ee] underline cursor-pointer"
              >
                Go to Verification &rarr;
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              disabled={isSubmitting}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-all duration-200 outline-none focus:ring-4 focus:ring-violet-500/10 ${errors.email ? 'border-rose-400 focus:border-rose-500' : 'border-[#E2E8F0] focus:border-[#6545FF]'
                }`}
            />
            {errors.email && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-all duration-200 outline-none focus:ring-4 focus:ring-violet-500/10 ${errors.password ? 'border-rose-400 focus:border-rose-500' : 'border-[#E2E8F0] focus:border-[#6545FF]'
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#64748B] focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.password}</p>}
          </div>

          <div className="flex justify-end pt-0.5">
            <a
              href="/forgot-password"
              onClick={(e) => {
                e.preventDefault()
                const emailPayload = formData.email ? formData.email.trim() : ''
                if (onNavigate) {
                  onNavigate('/forgot-password', { email: emailPayload })
                } else {
                  window.history.pushState({ email: emailPayload }, '', '/forgot-password')
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }
              }}
              className="text-xs font-semibold text-[#6545FF] hover:text-[#5839ee] hover:underline transition-colors cursor-pointer"
            >
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] shadow-lg shadow-violet-500/25 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.99] mt-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs sm:text-sm text-[#64748B]">
          <span>Don't have an account? </span>
          <a
            href="/register"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/register')
              }
            }}
            className="text-[#6545FF] font-semibold hover:text-[#5839ee] hover:underline"
          >
            Create one
          </a>
        </div>
      </div>
    </div>
  )
}
