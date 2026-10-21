import { useState, useEffect } from 'react'
import { requestForgotPasswordOtp, verifyResetOtp, resetPasswordWithToken } from '../services/authService'

export default function ForgotPasswordPage({ onNavigate, initialEmail }) {
  const [email, setEmail] = useState('')
  const [isEditingEmail, setIsEditingEmail] = useState(false)
  const [emailInput, setEmailInput] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)

  const [otp, setOtp] = useState('')
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false)
  const [isOtpVerified, setIsOtpVerified] = useState(false)
  const [resetToken, setResetToken] = useState('')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [resendCooldown, setResendCooldown] = useState(0)
  const [isResending, setIsResending] = useState(false)

  const [otpError, setOtpError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [generalError, setGeneralError] = useState('')
  const [generalSuccess, setGeneralSuccess] = useState('')
  const [isSuccessDone, setIsSuccessDone] = useState(false)

  useEffect(() => {
    const resolvedEmail =
      initialEmail ||
      (typeof window !== 'undefined' && window.history?.state?.email) ||
      ''
    if (resolvedEmail) {
      setEmail(resolvedEmail)
      setEmailInput(resolvedEmail)
      setIsEditingEmail(false)
    } else {
      setIsEditingEmail(true)
    }
  }, [initialEmail])

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const handleSendInitialOtp = async (e) => {
    if (e) e.preventDefault()
    setGeneralError('')
    setGeneralSuccess('')
    setOtpError('')

    const cleanEmail = emailInput.trim().toLowerCase()
    if (!cleanEmail) {
      setGeneralError('Please enter your email address.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(cleanEmail)) {
      setGeneralError('Please enter a valid email address.')
      return
    }

    setIsSendingOtp(true)
    try {
      await requestForgotPasswordOtp({ email: cleanEmail })
      setEmail(cleanEmail)
      setIsEditingEmail(false)
      setIsOtpVerified(false)
      setResetToken('')
      setOtp('')
      setPassword('')
      setConfirmPassword('')
      setResendCooldown(60)
      setGeneralSuccess('A 6-digit verification code has been sent if an account exists for this email.')
    } catch (err) {
      setGeneralError(err.message || 'Failed to send verification code. Please try again.')
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending || isOtpVerified) return

    setGeneralError('')
    setGeneralSuccess('')
    setOtpError('')
    setIsResending(true)

    try {
      await requestForgotPasswordOtp({ email })
      setIsOtpVerified(false)
      setResetToken('')
      setOtp('')
      setPassword('')
      setConfirmPassword('')
      setResendCooldown(60)
      setGeneralSuccess('A new verification code has been sent.')
    } catch (err) {
      setGeneralError(err.message || 'Failed to resend code. Please try again.')
    } finally {
      setIsResending(false)
    }
  }

  const handleVerifyOtp = async () => {
    setOtpError('')
    setGeneralError('')
    setGeneralSuccess('')

    const cleanOtp = otp.trim()
    if (cleanOtp.length !== 6 || !/^\d{6}$/.test(cleanOtp)) {
      setOtpError('Please enter a valid 6-digit verification code.')
      return
    }

    setIsVerifyingOtp(true)
    try {
      const response = await verifyResetOtp({ email, otp: cleanOtp })
      const token = response?.data?.resetToken || response?.resetToken
      if (!token) {
        throw new Error('Verification failed. No reset token was issued.')
      }

      setResetToken(token)
      setIsOtpVerified(true)
      setGeneralSuccess('Email verified successfully! You can now enter your new password.')
    } catch (err) {
      setOtpError(err.message || 'Invalid or expired verification code.')
      setIsOtpVerified(false)
      setResetToken('')
    } finally {
      setIsVerifyingOtp(false)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    setPasswordError('')
    setGeneralError('')

    if (!isOtpVerified || !resetToken) {
      setGeneralError('Please verify your verification code first.')
      return
    }

    if (!password || password.length < 8) {
      setPasswordError('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      await resetPasswordWithToken({
        resetToken,
        newPassword: password,
      })

      setResetToken('')
      setPassword('')
      setConfirmPassword('')
      setIsSuccessDone(true)
      setGeneralSuccess('Password updated successfully! Redirecting to sign in...')

      setTimeout(() => {
        if (onNavigate) {
          onNavigate('/login')
        } else {
          window.history.pushState({}, '', '/login')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      }, 2000)
    } catch (err) {
      setGeneralError(err.message || 'Failed to update password. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isFormValid =
    isOtpVerified &&
    password.length >= 8 &&
    confirmPassword.length >= 8 &&
    password === confirmPassword &&
    !isSubmitting

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8F9FF] via-[#F4F3FF] to-[#FAF8FF] flex flex-col items-center px-4 py-8 sm:py-12 relative overflow-y-auto font-sans">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-violet-200/40 via-purple-100/30 to-indigo-100/30 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-[440px] bg-white rounded-3xl border border-[#EDE9FE] shadow-2xl shadow-violet-500/5 p-7 sm:p-9 relative z-10 transition-all duration-200 my-auto">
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

        <div className="flex flex-col items-center text-center mb-5">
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

          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#111827] tracking-tight mb-1">
            Reset Your Password
          </h1>

          {isEditingEmail ? (
            <form onSubmit={handleSendInitialOtp} className="w-full mt-3">
              <p className="text-xs sm:text-sm text-[#64748B] mb-2.5">
                Enter your account email to receive a password reset code:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value)
                    setGeneralError('')
                  }}
                  placeholder="name@example.com"
                  disabled={isSendingOtp}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#6545FF] focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                />
                <button
                  type="submit"
                  disabled={isSendingOtp || !emailInput.trim()}
                  className="px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] shadow-md shadow-violet-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center shrink-0"
                >
                  {isSendingOtp ? (
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  ) : (
                    <span>Send Code</span>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-1">
              <p className="text-xs sm:text-sm text-[#64748B]">
                We've sent a 6-digit verification code to
              </p>
              <div className="flex items-center justify-center gap-1.5 mt-0.5">
                <span className="text-sm font-bold text-[#111827] break-all">{email}</span>
                {!isOtpVerified && (
                  <button
                    type="button"
                    onClick={() => setIsEditingEmail(true)}
                    className="text-xs font-semibold text-[#6545FF] hover:text-[#5839ee] hover:underline cursor-pointer"
                    title="Change email"
                  >
                    (Change)
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {generalError && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-200">
            <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{generalError}</span>
          </div>
        )}

        {generalSuccess && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-200">
            <svg className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>{generalSuccess}</span>
          </div>
        )}

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label htmlFor="otp-input" className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              Verification Code
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, '').slice(0, 6)
                  setOtp(clean)
                  setOtpError('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    if (otp.length === 6 && !isVerifyingOtp && !isOtpVerified && !isEditingEmail) {
                      handleVerifyOtp()
                    }
                  }
                }}
                placeholder="Enter 6-digit code"
                disabled={isVerifyingOtp || isOtpVerified || isEditingEmail}
                className={`flex-1 px-3.5 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-all outline-none focus:ring-4 focus:ring-violet-500/10 ${otpError
                    ? 'border-rose-400 focus:border-rose-500'
                    : isOtpVerified
                      ? 'border-emerald-400 bg-emerald-50/40 text-emerald-800'
                      : 'border-[#E2E8F0] focus:border-[#6545FF]'
                  } ${isOtpVerified || isEditingEmail ? 'cursor-not-allowed bg-slate-50' : 'bg-white'}`}
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={otp.length !== 6 || isVerifyingOtp || isOtpVerified || isEditingEmail}
                className="px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] shadow-md shadow-violet-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center shrink-0 min-w-[92px]"
              >
                {isVerifyingOtp ? (
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : isOtpVerified ? (
                  <span className="flex items-center gap-1 font-bold">Verified &#10003;</span>
                ) : (
                  <span>Verify</span>
                )}
              </button>
            </div>

            {otpError && <p className="text-xs text-rose-500 font-medium mt-1.5">{otpError}</p>}

            {!isEditingEmail && (
              <div className="flex items-center justify-end gap-1 mt-1.5 text-xs text-[#64748B]">
                <span>Didn't receive the code?</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending || resendCooldown > 0 || isOtpVerified}
                  className="text-[#6545FF] font-semibold hover:text-[#5839ee] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer disabled:cursor-not-allowed ml-0.5"
                >
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : isResending
                      ? 'Resending...'
                      : 'Resend Code'}
                </button>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="new-password" className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setPasswordError('')
                }}
                placeholder="Enter new password"
                disabled={!isOtpVerified || isSubmitting}
                className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-all outline-none focus:ring-4 focus:ring-violet-500/10 ${!isOtpVerified
                    ? 'bg-slate-50 border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                    : 'bg-white border-[#E2E8F0] focus:border-[#6545FF]'
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={!isOtpVerified || isSubmitting}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#64748B] focus:outline-none disabled:cursor-not-allowed cursor-pointer"
                aria-label={showPassword ? 'Hide new password' : 'Show new password'}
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
          </div>

          <div>
            <label htmlFor="confirm-password" className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  setPasswordError('')
                }}
                placeholder="Confirm new password"
                disabled={!isOtpVerified || isSubmitting}
                className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-all outline-none focus:ring-4 focus:ring-violet-500/10 ${!isOtpVerified
                    ? 'bg-slate-50 border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                    : 'bg-white border-[#E2E8F0] focus:border-[#6545FF]'
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={!isOtpVerified || isSubmitting}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#64748B] focus:outline-none disabled:cursor-not-allowed cursor-pointer"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? (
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
            {passwordError && <p className="text-xs text-rose-500 font-medium mt-1.5">{passwordError}</p>}
            {isOtpVerified && confirmPassword && password !== confirmPassword && (
              <p className="text-xs text-rose-500 font-medium mt-1.5">Passwords do not match</p>
            )}
            {isOtpVerified && password && password.length < 8 && (
              <p className="text-xs text-amber-600 font-medium mt-1.5">Password must be at least 8 characters</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isFormValid || isSuccessDone}
            className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-white transition-all duration-200 flex items-center justify-center gap-2 mt-2 ${isFormValid && !isSuccessDone
                ? 'bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] shadow-lg shadow-violet-500/25 cursor-pointer active:scale-[0.99]'
                : 'bg-gradient-to-r from-[#6545FF]/50 to-[#8B5CF6]/50 cursor-not-allowed opacity-60'
              }`}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Updating Password...</span>
              </>
            ) : isSuccessDone ? (
              <span>Password Updated!</span>
            ) : (
              <span>Update Password</span>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
