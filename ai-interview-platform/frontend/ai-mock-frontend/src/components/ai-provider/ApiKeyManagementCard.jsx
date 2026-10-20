import { useState } from 'react'

export default function ApiKeyManagementCard({
  config,
  onSaveKey,
  onDeleteKey,
  isSaving,
  isDeleting,
}) {
  const [apiKeyInput, setApiKeyInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [validationError, setValidationError] = useState('')

  const isPersonalKeyActive = config?.mode === 'PERSONAL_KEY' && config?.keyValidated

  const handleInputChange = (e) => {
    setApiKeyInput(e.target.value)
    if (validationError) {
      setValidationError('')
    }
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()

    if (!apiKeyInput.trim()) {
      setValidationError('Please enter a Google Gemini API key')
      return
    }

    if (isSaving) return

    setValidationError('')
    const success = await onSaveKey(apiKeyInput.trim())
    if (success) {
      setApiKeyInput('')
      setShowPassword(false)
    }
  }

  const handleConfirmDelete = async () => {
    const success = await onDeleteKey()
    if (success) {
      setShowDeleteConfirm(false)
      setApiKeyInput('')
    }
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Your Gemini API Key
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Enter your own Google Gemini API key to use instead of the default key.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="geminiApiKeyInput"
            className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Gemini API Key
          </label>
          <div className="relative">
            <input
              id="geminiApiKeyInput"
              type={showPassword ? 'text' : 'password'}
              autoComplete="off"
              spellCheck="false"
              value={apiKeyInput}
              onChange={handleInputChange}
              disabled={isSaving || isDeleting}
              placeholder="Enter your Gemini API key"
              className={`w-full pl-4 pr-11 py-2.5 rounded-xl bg-white border text-sm text-slate-900 placeholder:text-slate-400 font-mono transition-all focus:outline-none focus:ring-2 ${
                validationError
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-violet-500 focus:ring-violet-500/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isSaving || isDeleting}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors cursor-pointer"
              aria-label={showPassword ? 'Hide API key' : 'Show API key'}
            >
              {showPassword ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {validationError && (
            <p className="text-xs text-rose-600 font-medium mt-1.5 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{validationError}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isSaving || isDeleting || !apiKeyInput.trim()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
          >
            {isSaving ? (
              <>
                <svg className="w-4 h-4 animate-spin shrink-0" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Validating Key...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Save & Validate Key</span>
              </>
            )}
          </button>

          {isPersonalKeyActive && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isSaving || isDeleting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 border border-rose-200 hover:bg-rose-50 active:scale-[0.98] transition-all cursor-pointer shrink-0 disabled:opacity-50"
            >
              {isDeleting ? (
                <>
                  <svg className="w-4 h-4 animate-spin shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Removing...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  <span>Remove Key</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 pt-1">
          <svg className="w-3.5 h-3.5 text-violet-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>Your key is encrypted and stored securely. We never display your key.</span>
        </div>
      </form>

      <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-slate-700 space-y-2">
        <div className="flex items-center gap-2 font-bold text-indigo-900">
          <svg className="w-4 h-4 text-indigo-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <span>Important</span>
        </div>
        <ul className="space-y-1.5 pl-6 list-disc text-slate-600">
          <li>Use your own Google Gemini API key to get unlimited mock interviews.</li>
          <li>Your key is encrypted and stored securely.</li>
          <li>You will be charged by Google for API usage.</li>
          <li>If you don&apos;t add a key, we&apos;ll use our default key with a limited number of mock starts.</li>
          <li>You can remove or replace your key at any time.</li>
        </ul>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <svg className="w-6 h-6 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Remove Personal Gemini Key?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                You will revert to the platform default key, and the standard mock interview quota (2 starts per 24 hours) will be re-applied to your account.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-[0.98] shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Removing...</span>
                  </>
                ) : (
                  <span>Remove Key</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
