import { useState } from 'react'
import { logoutUser, clearAuthTokens } from '../../services/authService'
import { deleteUserAccount } from '../../services/userService'

export default function AccountActionsCard({ onNavigate }) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logoutUser()
    } finally {
      setIsLoggingOut(false)
      setShowConfirm(false)
      if (onNavigate) {
        onNavigate('/login')
      } else {
        window.history.pushState({}, '', '/login')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    }
  }

  const handleConfirmDelete = async () => {
    if (deleteConfirmText !== 'DELETE') return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteUserAccount()
      clearAuthTokens()
      if (onNavigate) {
        onNavigate('/register')
      } else {
        window.history.pushState({}, '', '/register')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete account. Please try again.')
      setIsDeleting(false)
    }
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Account Actions
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Manage your account session and security.
        </p>
      </div>

      <div className="pt-1 space-y-3">
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Logout
              </h4>
              <p className="text-xs text-slate-500">
                Sign out of your session on this device.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-100 active:scale-[0.98] transition-all cursor-pointer shrink-0 shadow-xs"
          >
            Logout
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-rose-50/50 border border-rose-200/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-950">
                Delete Account
              </h4>
              <p className="text-xs text-rose-600/90">
                Permanently delete your profile and all data.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowDeleteModal(true)
              setDeleteConfirmText('')
              setDeleteError(null)
            }}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 border border-rose-300 bg-white hover:bg-rose-50 active:scale-[0.98] transition-all cursor-pointer shrink-0 shadow-xs"
          >
            Delete
          </button>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <svg className="w-6 h-6 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Log Out of PrepBuddy?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                If you have an interview currently in progress, <strong className="font-bold text-amber-700">it will be discarded and marked as abandoned</strong>.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleConfirmLogout}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 active:scale-[0.98] shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isLoggingOut ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Logging out...</span>
                  </>
                ) : (
                  <span>Log Out</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 border border-rose-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <svg className="w-6 h-6 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Delete Account Permanently?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                This action is <strong className="font-bold text-rose-600">irreversible</strong>. All your data will be permanently wiped from our database, including:
              </p>
              <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside bg-rose-50/60 p-3 rounded-xl border border-rose-100">
                <li>All uploaded resumes and extracted profiles</li>
                <li>Job descriptions and resume match reports</li>
                <li>Mock interview sessions, AI turns, and evaluations</li>
                <li>Practice sessions, coding runs, and defense history</li>
                <li>Custom AI API configurations and saved credentials</li>
              </ul>
            </div>

            {deleteError && (
              <div className="p-3 rounded-xl bg-rose-100/70 border border-rose-300 text-rose-900 text-xs font-semibold">
                {deleteError}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Please type <span className="font-mono text-rose-600 font-extrabold">DELETE</span> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                disabled={isDeleting}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all disabled:bg-slate-100"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeleteConfirmText('')
                  setDeleteError(null)
                }}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-[0.98] shadow-sm cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Deleting account...</span>
                  </>
                ) : (
                  <span>Permanently Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
