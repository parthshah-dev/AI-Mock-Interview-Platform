import { useState, useEffect, useRef } from 'react'
import { verifyEmailUser, resendOtpUser } from '../services/authService'

export default function VerifyEmailPage({ onNavigate, email: propEmail }) {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [timeLeft, setTimeLeft] = useState(600)
  const [isExpired, setIsExpired] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const inputRefs = useRef([])

  useEffect(() => {
    const resolvedEmail =
      propEmail ||
      (typeof window !== 'undefined' && window.history?.state?.email) ||
      (typeof window !== 'undefined' && sessionStorage.getItem('prepbuddy_pending_email')) ||
      ''
    setEmail(resolvedEmail)
  }, [propEmail])

  useEffect(() => {
    if (inputRefs.current[0] && email) {
      inputRefs.current[0].focus()
    }
  }, [email])

  useEffect(() => {
    if (timeLeft <= 0) {
      setIsExpired(true)
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsExpired(true)
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleDigitChange = (value, index) => {
    setError('')
    setSuccessMessage('')

    const cleanValue = value.replace(/\D/g, '')
    if (!cleanValue && value !== '') return

    const newDigit = cleanValue.slice(-1)
    const newOtp = [...otp]
    newOtp[index] = newDigit
    setOtp(newOtp)

    if (newDigit && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        const newOtp = [...otp]
        newOtp[index - 1] = ''
        setOtp(newOtp)
        inputRefs.current[index - 1]?.focus()
      } else {
        const newOtp = [...otp]
        newOtp[index] = ''
        setOtp(newOtp)
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault()
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault()
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')

    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pastedData) return

    const newOtp = [...otp]
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || ''
    }
    setOtp(newOtp)

    const nextIndex = Math.min(pastedData.length, 5)
    inputRefs.current[nextIndex]?.focus()
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!email) {
      setError('No verification email provided. Please sign up or sign in first.')
      return
    }

    const code = otp.join('')
    if (code.length < 6) {
      setError('Please enter all 6 digits of your verification code.')
      return
    }

    if (isExpired) {
      setError('Your verification code has expired. Request a new code to continue.')
      return
    }

    setIsVerifying(true)

    try {
      await verifyEmailUser({
        email,
        otp: code,
      })

      setSuccessMessage('Email verified successfully! Redirecting to sign in...')
      sessionStorage.removeItem('prepbuddy_pending_email')

      setTimeout(() => {
        if (onNavigate) {
          onNavigate('/login')
        } else {
          window.history.pushState({}, '', '/login')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      }, 1500)
    } catch (err) {
      const msg = err.message || 'Verification failed. Please check the code and try again.'
      if (msg.toLowerCase().includes('expired')) {
        setIsExpired(true)
        setError('Your verification code has expired. Request a new code to continue.')
      } else if (msg.toLowerCase().includes('invalid')) {
        setError('The code you entered is incorrect. Please try again.')
      } else {
        setError(msg)
      }
    } finally {
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    if (!email) {
      setError('No email address found to resend verification code.')
      return
    }

    setError('')
    setSuccessMessage('')
    setIsResending(true)

    try {
      await resendOtpUser({ email })
      setOtp(['', '', '', '', '', ''])
      setTimeLeft(600)
      setIsExpired(false)
      setSuccessMessage('A new 6-digit verification code has been sent to your email.')
      setTimeout(() => {
        inputRefs.current[0]?.focus()
      }, 50)
    } catch (err) {
      setError(err.message || 'Failed to resend code. Please try again shortly.')
    } finally {
      setIsResending(false)
    }
  }

  const isFormComplete = otp.every((digit) => digit !== '')

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8F9FF] via-[#F4F3FF] to-[#FAF8FF] flex flex-col items-center px-4 py-8 sm:py-12 relative overflow-y-auto font-sans">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-violet-200/40 via-purple-100/30 to-indigo-100/30 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-[430px] bg-white rounded-3xl border border-[#EDE9FE] shadow-2xl shadow-violet-500/5 p-7 sm:p-9 relative z-10 transition-all duration-200 my-auto text-center">
        <div className="flex items-center justify-between w-full mb-3">
          <button
            type="button"
            onClick={() => {
              if (onNavigate) {
                onNavigate('/login')
              } else {
                window.history.pushState({}, '', '/login')
                window.dispatchEvent(new PopStateEvent('popstate'))
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#6545FF] transition-colors cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Sign In</span>
          </button>
        </div>

        <div className="flex flex-col items-center text-center mb-2">
          <a
            href="/"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/')
              }
            }}
            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-xl bg-[#0B1025] border border-violet-500/20 shadow-sm mb-3.5 hover:scale-105 transition-transform"
          >
            <img src="/logo.png" alt="PrepBuddy" className="h-7 w-auto object-contain" />
          </a>
        </div>

        <div className="flex justify-center my-1 sm:my-2">
          <img
            src="/email_verification.png"
            alt="Email Verification"
            className="w-36 h-36 sm:w-40 sm:h-40 object-contain pointer-events-none select-none"
          />
        </div>

        <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#111827] tracking-tight mb-2">
          Verify Your Email
        </h1>

        {email ? (
          <div className="mb-6">
            <p className="text-xs sm:text-sm text-[#64748B] mb-1">
              We've sent a 6-digit verification code to
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#111827] break-all">
              {email}
            </p>
          </div>
        ) : (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm text-left">
            <p className="font-semibold mb-1">No pending verification found</p>
            <p className="text-[#64748B] mb-3">Please sign up for an account or sign in to continue.</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/register')}
                className="text-xs font-semibold text-[#6545FF] hover:underline cursor-pointer"
              >
                Go to Register &rarr;
              </button>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/login')}
                className="text-xs font-semibold text-[#64748B] hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm flex items-start gap-2.5 text-left animate-in fade-in duration-200">
            <svg className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5 text-left animate-in fade-in duration-200">
            <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleVerify}>
          <div className="flex justify-center items-center gap-2 sm:gap-2.5 mb-4">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={handlePaste}
                disabled={isVerifying || isExpired || !email}
                aria-label={`Digit ${index + 1}`}
                className={`w-11 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold rounded-xl border transition-all duration-200 outline-none text-[#111827] bg-white ${isExpired
                    ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                    : error
                      ? 'border-rose-400 text-[#111827] focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10'
                      : 'border-[#DCE3F0] text-[#111827] focus:border-[#6545FF] focus:ring-4 focus:ring-violet-500/10'
                  }`}
              />
            ))}
          </div>

          <div className="text-xs sm:text-sm font-medium text-[#64748B] mb-6">
            {!isExpired ? (
              <span>
                Code expires in{' '}
                <strong className="text-[#111827] font-bold tracking-tight">
                  {formatTime(timeLeft)}
                </strong>
              </span>
            ) : (
              <span className="text-rose-500 font-semibold">
                Code expired. Please request a new code.
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isVerifying || isExpired || !isFormComplete || !email}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] shadow-lg shadow-violet-500/25 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            {isVerifying ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Verifying...</span>
              </>
            ) : (
              <span>Verify & Continue</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs sm:text-sm text-[#64748B]">
          <span>Didn't receive the code? </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending || isVerifying || !email}
            className="text-[#6545FF] font-semibold hover:text-[#5839ee] hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isResending ? 'Sending code...' : 'Resend Code'}
          </button>
        </div>
      </div>
    </div>
  )
}
