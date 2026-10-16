import { useState } from 'react'

export default function VerifyEmailHandoff({ onNavigate, email: initialEmail }) {
  const email = initialEmail || (typeof window !== 'undefined' && window.history?.state?.email) || ''
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!otp.trim()) {
      setError('Please enter the 6-digit OTP')
      return
    }

    setIsVerifying(true)
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(data?.message || 'Verification failed')
      }

      setMessage('Email verified successfully! You can now sign in.')
      setTimeout(() => {
        if (onNavigate) onNavigate('/login')
      }, 1500)
    } catch (err) {
      setError(err.message || 'Failed to verify email')
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8F9FF] via-[#F4F3FF] to-[#FAF8FF] flex flex-col justify-center items-center px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      <div className="w-full max-w-[460px] bg-white rounded-3xl border border-[#EDE9FE] shadow-2xl shadow-violet-500/5 p-7 sm:p-9 relative z-10 text-center">
        <div className="inline-flex items-center justify-center px-4 py-2 rounded-2xl bg-[#0B1025] border border-violet-500/20 shadow-sm mb-6">
          <img src="/logo.png" alt="PrepBuddy" className="h-7 w-auto object-contain" />
        </div>

        <div className="w-14 h-14 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center mx-auto mb-4 text-[#6545FF]">
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>

        <h1 className="text-2xl font-extrabold text-[#111827] tracking-tight mb-2">
          Verify Your Email
        </h1>

        {email ? (
          <p className="text-sm text-[#64748B] mb-6">
            We sent a 6-digit verification code to <strong className="text-[#0F172A]">{email}</strong>.
          </p>
        ) : (
          <p className="text-sm text-[#64748B] mb-6">
            Please enter your verification code to activate your account.
          </p>
        )}

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <input
              type="text"
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full text-center tracking-[0.3em] font-mono text-lg font-bold px-4 py-3 rounded-xl border border-[#E2E8F0] focus:border-[#6545FF] focus:ring-4 focus:ring-violet-500/10 outline-none text-[#111827] bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] shadow-lg shadow-violet-500/25 transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            {isVerifying ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs sm:text-sm text-[#64748B] pt-4 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('/register')}
            className="text-[#6545FF] hover:underline cursor-pointer"
          >
            Back to Register
          </button>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('/login')}
            className="text-[#6545FF] hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  )
}
