import { useState, useEffect } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import AiProviderBanner from '../components/ai-provider/AiProviderBanner'
import CurrentConfigCard from '../components/ai-provider/CurrentConfigCard'
import MockInterviewUsageCard from '../components/ai-provider/MockInterviewUsageCard'
import ApiKeyManagementCard from '../components/ai-provider/ApiKeyManagementCard'
import AboutGeminiCard from '../components/ai-provider/AboutGeminiCard'
import NeedHelpCard from '../components/ai-provider/NeedHelpCard'
import AiProviderHowItWorksModal from '../components/ai-provider/AiProviderHowItWorksModal'
import {
  fetchAiProviderConfig,
  saveGeminiApiKey,
  deleteGeminiApiKey,
  fetchMockUsage,
} from '../services/aiProviderService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function AiProviderSettingsPage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [config, setConfig] = useState(null)
  const [usage, setUsage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [howItWorksOpen, setHowItWorksOpen] = useState(false)
  const [retryTrigger, setRetryTrigger] = useState(0)

  useEffect(() => {
    let ignore = false

    const loadSettingsData = async () => {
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
        const [userData, configData, usageData] = await Promise.all([
          fetchCurrentUser().catch(() => null),
          fetchAiProviderConfig().catch((err) => {
            throw err
          }),
          fetchMockUsage().catch(() => null),
        ])

        if (!ignore) {
          if (userData) setUser(userData)
          setConfig(configData)
          setUsage(usageData)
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
          setErrorMessage(err.message || 'Failed to load AI Provider settings. Please check your connection.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadSettingsData()

    return () => {
      ignore = true
    }
  }, [onNavigate, retryTrigger])

  const handleRetry = () => {
    setLoading(true)
    setErrorMessage('')
    setRetryTrigger((prev) => prev + 1)
  }

  const handleSaveKey = async (apiKey) => {
    setIsSaving(true)
    setSuccessMessage('')
    setErrorMessage('')

    try {
      const updatedConfig = await saveGeminiApiKey(apiKey)
      setConfig(updatedConfig)
      setSuccessMessage('Personal Google Gemini key validated and activated successfully. Platform mock-start limit is now bypassed.')

      const freshUsage = await fetchMockUsage().catch(() => null)
      if (freshUsage) {
        setUsage(freshUsage)
      }
      return true
    } catch (err) {
      setErrorMessage(err.message || 'Failed to validate and save Gemini API key. Please verify your key.')
      return false
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteKey = async () => {
    setIsDeleting(true)
    setSuccessMessage('')
    setErrorMessage('')

    try {
      const updatedConfig = await deleteGeminiApiKey()
      setConfig(updatedConfig)
      setSuccessMessage('Personal Google Gemini key removed. Reverted to default key mode.')

      const freshUsage = await fetchMockUsage().catch(() => null)
      if (freshUsage) {
        setUsage(freshUsage)
      }
      return true
    } catch (err) {
      setErrorMessage(err.message || 'Failed to remove personal Gemini API key.')
      return false
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AuthenticatedLayout currentPath="/settings/ai-provider" onNavigate={onNavigate} user={user}>
      <div className="space-y-6 sm:space-y-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              AI Provider Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Configure your Google Gemini API key to power your mock interviews and get the best experience.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHowItWorksOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>How it works?</span>
          </button>
        </div>

        <AiProviderBanner />

        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <svg className="w-5 h-5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span className="font-medium">{successMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              className="text-emerald-700 hover:text-emerald-900 p-1 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
              aria-label="Dismiss message"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <svg className="w-5 h-5 text-rose-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="font-medium">{errorMessage}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRetry}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setErrorMessage('')}
                className="text-rose-700 hover:text-rose-900 p-1 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer"
                aria-label="Dismiss error"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/3" />
                <div className="h-20 bg-slate-100 rounded-2xl w-full" />
                <div className="space-y-3 pt-2">
                  <div className="h-8 bg-slate-100 rounded-lg w-full" />
                  <div className="h-8 bg-slate-100 rounded-lg w-full" />
                  <div className="h-8 bg-slate-100 rounded-lg w-full" />
                </div>
              </div>
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/3" />
                <div className="h-24 bg-slate-100 rounded-2xl w-full" />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/2" />
                <div className="h-10 bg-slate-100 rounded-xl w-full" />
                <div className="h-10 bg-slate-200 rounded-xl w-full" />
                <div className="h-28 bg-slate-100 rounded-2xl w-full" />
              </div>
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded-md w-1/2" />
                <div className="space-y-2">
                  <div className="h-4 bg-slate-100 rounded w-full" />
                  <div className="h-4 bg-slate-100 rounded w-5/6" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-6">
              <CurrentConfigCard config={config} usage={usage} />
              <MockInterviewUsageCard config={config} usage={usage} />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <ApiKeyManagementCard
                config={config}
                onSaveKey={handleSaveKey}
                onDeleteKey={handleDeleteKey}
                isSaving={isSaving}
                isDeleting={isDeleting}
              />
              <AboutGeminiCard />
              <NeedHelpCard />
            </div>
          </div>
        )}
      </div>

      <AiProviderHowItWorksModal
        isOpen={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
      />
    </AuthenticatedLayout>
  )
}
