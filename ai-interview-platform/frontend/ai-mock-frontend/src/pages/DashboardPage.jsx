import { useEffect, useState } from 'react'
import { isAuthenticated, getUserEmail, logoutUser } from '../services/authService'

export default function DashboardPage({ onNavigate }) {
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    if (!isAuthenticated()) {
      if (onNavigate) {
        onNavigate('/login')
      } else {
        window.history.pushState({}, '', '/login')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
      return
    }
    setUserEmail(getUserEmail())
  }, [onNavigate])

  const handleLogout = async () => {
    await logoutUser()
    if (onNavigate) {
      onNavigate('/login')
    } else {
      window.history.pushState({}, '', '/login')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  return (
    <div className="min-h-screen bg-[#070B1D] text-[#F8FAFC] flex flex-col font-sans selection:bg-[#6545FF] selection:text-white">
      <header className="border-b border-violet-500/15 bg-[#0B1025]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a
            href="/"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/')
              }
            }}
            className="flex items-center gap-3 group"
          >
            <img src="/logo.png" alt="PrepBuddy" className="h-8 w-auto object-contain transition-transform group-hover:scale-105" />
          </a>

          <div className="flex items-center gap-4">
            {userEmail && (
              <span className="hidden sm:inline-block text-xs font-medium text-[#94A3B8] px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                {userEmail}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-white/5 hover:bg-rose-500/10 text-[#94A3B8] hover:text-rose-400 border border-white/10 hover:border-rose-500/30 transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#0E1538] to-[#121A45] border border-violet-500/20 shadow-xl mb-8 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30 mb-3">
              PrepBuddy AI Workspace
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
              Ready to ace your upcoming interviews?
            </h1>
            <p className="text-sm text-[#94A3B8] mb-6">
              Launch adaptive mock sessions, analyze real-time feedback, and practice behavioral & technical questions tailored to your dream roles.
            </p>
            <button
              onClick={() => alert('Mock interview session setup module is active.')}
              className="py-3 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] shadow-lg shadow-violet-500/25 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              Start New Mock Interview &rarr;
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl p-5 bg-[#0B1025]/60 border border-violet-500/15">
            <div className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1">
              Active Sessions
            </div>
            <div className="text-2xl font-bold text-white mb-2">Ready</div>
            <p className="text-xs text-[#94A3B8]">
              Prepare role-specific question sets and adaptive follow-ups.
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-[#0B1025]/60 border border-violet-500/15">
            <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
              Account Status
            </div>
            <div className="text-2xl font-bold text-white mb-2">Verified</div>
            <p className="text-xs text-[#94A3B8]">
              Full platform access granted with Gemini AI intelligence.
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-[#0B1025]/60 border border-violet-500/15">
            <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
              Daily Usage Limit
            </div>
            <div className="text-2xl font-bold text-white mb-2">Available</div>
            <p className="text-xs text-[#94A3B8]">
              2 free mock interview attempts per rolling 24-hour window.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
