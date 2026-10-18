import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AuthenticatedLayout({
  currentPath,
  onNavigate,
  user,
  children,
  hideTopbar = false,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex font-sans selection:bg-violet-600 selection:text-white">
      <div className="hidden lg:block fixed inset-y-0 left-0 z-40">
        <Sidebar currentPath={currentPath} onNavigate={onNavigate} />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[85vw] h-full shadow-2xl flex flex-col">
            <Sidebar
              currentPath={currentPath}
              onNavigate={onNavigate}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex-1 lg:pl-60 flex flex-col min-w-0 min-h-screen">
        {!hideTopbar ? (
          <Topbar
            user={user}
            onNavigate={onNavigate}
            onOpenMobile={() => setMobileOpen(true)}
          />
        ) : (
          <div className="lg:hidden p-4 flex items-center justify-between border-b border-slate-200/80 bg-white">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        )}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  )
}
