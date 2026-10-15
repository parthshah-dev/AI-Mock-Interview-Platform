import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import ConfirmationModal from '../components/common/ConfirmationModal'
import {
  getAllResumes,
  uploadResume,
  deleteResume,
  resolveResumeDisplayName,
} from '../services/resumeService'
import { fetchCurrentUser } from '../services/dashboardService'
import { isAuthenticated, clearAuthTokens, getValidAccessToken } from '../services/authService'

export default function ResumesPage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState(null)
  const [uploadError, setUploadError] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatusText, setUploadStatusText] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [sortBy, setSortBy] = useState('recent')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fileInputRef = useRef(null)

  const loadData = useCallback(async () => {
    const token = await getValidAccessToken()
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

    setLoading(true)
    setPageError(null)

    try {
      const [userData, resumesData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getAllResumes(),
      ])
      setUser(userData)
      setResumes(resumesData)
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setPageError('Unable to load your resumes. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [onNavigate])

  useEffect(() => {
    loadData()
  }, [loadData])

  const formatFileSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return dateString
    }
  }

  const formatRelativeTime = (dateString) => {
    if (!dateString) return 'Never'
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
      if (diffDays <= 0) return 'Today'
      if (diffDays === 1) return 'Yesterday'
      if (diffDays < 7) return `${diffDays} days ago`
      const weeks = Math.floor(diffDays / 7)
      if (weeks < 4) return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`
      const months = Math.floor(diffDays / 30)
      return `${months} ${months === 1 ? 'month' : 'months'} ago`
    } catch {
      return 'Recently'
    }
  }

  const handleFileValidation = (file) => {
    setUploadError(null)
    if (!file) return false

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Please select a valid PDF file.')
      return false
    }

    const MAX_SIZE = 5 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      setUploadError('File size exceeds the 5 MB limit.')
      return false
    }

    return true
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file && handleFileValidation(file)) {
      setSelectedFile(file)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file && handleFileValidation(file)) {
      setSelectedFile(file)
    }
  }

  const handleUploadSubmit = async () => {
    if (!selectedFile) return
    setIsUploading(true)
    setUploadError(null)
    setUploadStatusText('Uploading resume and extracting text...')

    try {
      const timeoutTimer = setTimeout(() => {
        setUploadStatusText('Analyzing resume with AI intelligence...')
      }, 1500)

      const newResume = await uploadResume(selectedFile)
      clearTimeout(timeoutTimer)

      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''

      if (newResume?.id) {
        if (onNavigate) {
          onNavigate(`/resumes/${newResume.id}`)
        } else {
          window.history.pushState({}, '', `/resumes/${newResume.id}`)
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      } else {
        await loadData()
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to process resume. Please ensure the PDF contains selectable text.')
    } finally {
      setIsUploading(false)
      setUploadStatusText('')
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteResume(deleteTarget.id)
      setResumes((prev) => prev.filter((r) => r.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (err) {
      setPageError(err.message || 'Failed to delete resume.')
    } finally {
      setIsDeleting(false)
    }
  }

  const sortedResumes = useMemo(() => {
    const list = [...resumes]
    if (sortBy === 'recent') {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    } else if (sortBy === 'oldest') {
      list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
    } else if (sortBy === 'name') {
      list.sort((a, b) => resolveResumeDisplayName(a).localeCompare(resolveResumeDisplayName(b)))
    }
    return list
  }, [resumes, sortBy])

  const totalResumes = resumes.length
  const analyzedCount = resumes.length
  const lastAnalyzedDate = resumes.length > 0
    ? [...resumes].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0]?.createdAt
    : null

  return (
    <AuthenticatedLayout
      currentPath="/resumes"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6 sm:space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Resume Analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Manage your resumes and explore your professional profile
          </p>
        </div>

        {pageError && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between text-xs sm:text-sm text-rose-700">
            <span>{pageError}</span>
            <button
              type="button"
              onClick={loadData}
              className="font-bold underline ml-3 cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div>
              {loading ? (
                <div className="h-6 w-12 bg-slate-200 rounded animate-pulse mb-1" />
              ) : (
                <div className="text-2xl font-bold text-slate-900 leading-none mb-1">
                  {totalResumes}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-700">
                Resumes
              </div>
              <div className="text-[11px] text-slate-400">
                Total uploaded
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              {loading ? (
                <div className="h-6 w-12 bg-slate-200 rounded animate-pulse mb-1" />
              ) : (
                <div className="text-2xl font-bold text-slate-900 leading-none mb-1">
                  {analyzedCount}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-700">
                Analyzed
              </div>
              <div className="text-[11px] text-slate-400">
                Successfully processed
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              {loading ? (
                <div className="h-6 w-20 bg-slate-200 rounded animate-pulse mb-1" />
              ) : (
                <div className="text-lg sm:text-xl font-bold text-slate-900 leading-none mb-1">
                  {formatRelativeTime(lastAnalyzedDate)}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-700">
                Last analyzed
              </div>
              <div className="text-[11px] text-slate-400">
                Most recent resume
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all ${
              isDragging
                ? 'border-violet-600 bg-violet-50/60 scale-[1.005]'
                : 'border-violet-200 bg-violet-50/20 hover:border-violet-300'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
              disabled={isUploading}
            />

            <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-600 mx-auto flex items-center justify-center mb-4 shadow-xs">
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1">
              Upload your resume
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mb-2">
              Drag and drop your PDF file here, or click to browse
            </p>
            <p className="text-[11px] font-semibold text-violet-600/80 mb-6 uppercase tracking-wider">
              PDF files up to 5 MB
            </p>

            {selectedFile ? (
              <div className="max-w-md mx-auto bg-white rounded-xl p-4 border border-violet-200 shadow-sm mb-4">
                <div className="flex items-center justify-between gap-3 text-left">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold text-xs shrink-0">
                      PDF
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {selectedFile.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatFileSize(selectedFile.size)}
                      </div>
                    </div>
                  </div>
                  {!isUploading && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                      className="text-xs font-semibold text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={handleUploadSubmit}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 disabled:opacity-50 cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    {isUploading && (
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                    )}
                    <span>{isUploading ? 'Analyzing...' : 'Upload & Analyze Resume'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>Choose PDF</span>
              </button>
            )}

            {isUploading && (
              <div className="mt-4 flex flex-col items-center justify-center gap-2 text-violet-700 text-xs sm:text-sm font-medium animate-pulse">
                <span>{uploadStatusText}</span>
              </div>
            )}

            {uploadError && (
              <div className="mt-4 max-w-md mx-auto p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {uploadError}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Your Resumes
            </h2>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
              >
                <option value="recent">Most Recent</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : sortedResumes.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                </svg>
              </div>
              <p className="text-sm font-semibold text-slate-700 mb-1">
                No resumes uploaded yet
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
                Upload your PDF resume above to extract skills, experience, and project highlights.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
              >
                Choose PDF file &rarr;
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sortedResumes.map((resume) => {
                const displayName = resolveResumeDisplayName(resume)
                const formattedDate = formatDate(resume.createdAt)
                return (
                  <div
                    key={resume.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs shrink-0">
                        PDF
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (onNavigate) {
                              onNavigate(`/resumes/${resume.id}`)
                            } else {
                              window.history.pushState({}, '', `/resumes/${resume.id}`)
                              window.dispatchEvent(new PopStateEvent('popstate'))
                            }
                          }}
                          className="text-sm font-bold text-slate-900 hover:text-violet-600 transition-colors truncate block text-left cursor-pointer"
                        >
                          {displayName}
                        </button>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Uploaded on {formattedDate || 'Recently'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-semibold text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>Analyzed</span>
                        {formattedDate && (
                          <span className="text-emerald-600/70 hidden md:inline">
                            &bull; Completed on {formattedDate}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (onNavigate) {
                              onNavigate(`/resumes/${resume.id}`)
                            } else {
                              window.history.pushState({}, '', `/resumes/${resume.id}`)
                              window.dispatchEvent(new PopStateEvent('popstate'))
                            }
                          }}
                          className="w-9 h-9 rounded-xl border border-slate-200 hover:border-violet-300 hover:bg-violet-50 text-slate-500 hover:text-violet-600 flex items-center justify-center transition-all cursor-pointer"
                          title="View Details"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(resume)}
                          className="w-9 h-9 rounded-xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-all cursor-pointer"
                          title="Delete Resume"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Resume"
        message={`Are you sure you want to delete "${resolveResumeDisplayName(deleteTarget)}"? This action will remove extracted skills, experience, and project defense data.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </AuthenticatedLayout>
  )
}
