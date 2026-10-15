import { useEffect } from 'react'
import AuthenticatedLayout from './AuthenticatedLayout'
import { isAuthenticated, clearAuthTokens } from '../../services/authService'

export default function PlaceholderModulePage({ title, subtitle, currentPath, onNavigate }) {
  useEffect(() => {
    if (!isAuthenticated()) {
      clearAuthTokens()
      if (onNavigate) {
        onNavigate('/login')
      } else {
        window.history.pushState({}, '', '/login')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    }
  }, [onNavigate])

  return (
    <AuthenticatedLayout currentPath={currentPath} onNavigate={onNavigate}>
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] max-w-3xl">
        <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-600 border border-violet-100 mb-4">
          Module Active
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
          {title}
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          {subtitle}
        </p>
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('/dashboard')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 cursor-pointer"
        >
          &larr; Back to Dashboard
        </button>
      </div>
    </AuthenticatedLayout>
  )
}
