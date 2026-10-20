import { useState, useEffect } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import ProfileBanner from '../components/profile/ProfileBanner'
import PersonalInfoCard from '../components/profile/PersonalInfoCard'
import EmailVerificationCard from '../components/profile/EmailVerificationCard'
import AccountOverviewCard from '../components/profile/AccountOverviewCard'
import AccountActionsCard from '../components/profile/AccountActionsCard'
import { fetchUserProfile } from '../services/userService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function ProfilePage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let ignore = false

    const loadProfileData = async () => {
      const token = await getValidAccessToken()
      if (ignore) return

      if (!token) {
        clearAuthTokens()
        if (onNavigate) {
          onNavigate('/login')
        } else {
          window.history.pushState({}, '', '/login')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
        return
      }

      try {
        const data = await fetchUserProfile()
        if (!ignore) {
          setUser(data)
        }
      } catch (err) {
        if (!ignore) {
          if (err.status === 401) {
            clearAuthTokens()
            if (onNavigate) {
              onNavigate('/login')
            } else {
              window.history.pushState({}, '', '/login')
              window.dispatchEvent(new PopStateEvent('popstate'))
            }
            return
          }
          setError(err.message || 'Unable to load profile data. Please check your connection and try again.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadProfileData()

    return () => {
      ignore = true
    }
  }, [onNavigate, retryCount])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setRetryCount((prev) => prev + 1)
  }

  const handleProfileUpdated = (updatedUser) => {
    if (updatedUser) {
      setUser(updatedUser)
    }
  }

  return (
    <AuthenticatedLayout currentPath="/settings/profile" onNavigate={onNavigate} user={user}>
      <div className="space-y-6 sm:space-y-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Profile & Account Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Manage your personal information, account settings, and security preferences.
            </p>
          </div>
        </div>

        <ProfileBanner />

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <svg className="w-5 h-5 text-rose-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-6 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/3" />
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-full bg-slate-200 shrink-0" />
                  <div className="space-y-3 flex-1">
                    <div className="h-4 bg-slate-200 rounded-md w-1/4" />
                    <div className="h-10 bg-slate-100 rounded-xl w-full" />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-4 bg-slate-200 rounded-md w-1/4" />
                  <div className="h-10 bg-slate-100 rounded-xl w-full" />
                </div>
              </div>
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/4" />
                <div className="h-24 bg-slate-100 rounded-2xl w-full" />
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/2" />
                <div className="space-y-3 pt-2">
                  <div className="h-8 bg-slate-100 rounded-lg w-full" />
                  <div className="h-8 bg-slate-100 rounded-lg w-full" />
                  <div className="h-8 bg-slate-100 rounded-lg w-full" />
                </div>
              </div>
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/2" />
                <div className="h-14 bg-slate-100 rounded-2xl w-full" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-6">
              <PersonalInfoCard user={user} onProfileUpdated={handleProfileUpdated} />
              <EmailVerificationCard user={user} />
            </div>

            <div className="lg:col-span-4 space-y-6">
              <AccountOverviewCard user={user} />
              <AccountActionsCard onNavigate={onNavigate} />
            </div>
          </div>
        )}
      </div>
    </AuthenticatedLayout>
  )
}
