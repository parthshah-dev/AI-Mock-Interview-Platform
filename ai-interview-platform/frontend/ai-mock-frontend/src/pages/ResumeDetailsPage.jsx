import { useState, useEffect, useMemo, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import ConfirmationModal from '../components/common/ConfirmationModal'
import {
  getResumeById,
  deleteResume,
  resolveResumeDisplayName,
} from '../services/resumeService'
import { fetchCurrentUser } from '../services/dashboardService'
import { isAuthenticated, clearAuthTokens, getValidAccessToken } from '../services/authService'

export default function ResumeDetailsPage({ resumeId, onNavigate }) {
  const [user, setUser] = useState(null)
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showAllSkills, setShowAllSkills] = useState(false)
  const [showAllProjects, setShowAllProjects] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const loadResumeData = useCallback(async () => {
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
    setError(null)

    try {
      const [userData, resumeData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getResumeById(resumeId),
      ])
      setUser(userData)
      setResume(resumeData)
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setError(err.message || 'Resume not found or unavailable.')
    } finally {
      setLoading(false)
    }
  }, [resumeId, onNavigate])

  useEffect(() => {
    loadResumeData()
  }, [loadResumeData])

  const handleDelete = async () => {
    if (!resume?.id) return
    setIsDeleting(true)
    try {
      await deleteResume(resume.id)
      if (onNavigate) {
        onNavigate('/resumes')
      } else {
        window.history.pushState({}, '', '/resumes')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    } catch (err) {
      setError(err.message || 'Failed to delete resume.')
      setShowDeleteModal(false)
    } finally {
      setIsDeleting(false)
    }
  }

  const allSkills = useMemo(() => {
    if (!resume) return []
    const set = new Set()
    if (Array.isArray(resume.skills)) {
      resume.skills.forEach((s) => {
        if (s?.trim()) set.add(s.trim())
      })
    }
    if (Array.isArray(resume.technologies)) {
      resume.technologies.forEach((t) => {
        if (t?.trim()) set.add(t.trim())
      })
    }
    return Array.from(set)
  }, [resume])

  const displayedSkills = showAllSkills ? allSkills : allSkills.slice(0, 14)

  const primaryRole = useMemo(() => {
    if (resume?.experience?.length > 0 && resume.experience[0]?.jobTitle) {
      return resume.experience[0].jobTitle
    }
    return user?.name || 'Professional Profile'
  }, [resume, user])

  const primaryCompany = useMemo(() => {
    if (resume?.experience?.length > 0 && resume.experience[0]?.company) {
      return resume.experience[0].company
    }
    return null
  }, [resume])

  const educationSummary = useMemo(() => {
    if (resume?.education?.length > 0) {
      const edu = resume.education[0]
      return edu.field ? `${edu.degree || 'Degree'} in ${edu.field}` : (edu.degree || edu.institution)
    }
    return null
  }, [resume])

  const experienceSummary = useMemo(() => {
    if (!resume?.experience || resume.experience.length === 0) return null
    const count = resume.experience.length
    return count > 2 ? `${count}+ Years Experience` : `${count} Position${count > 1 ? 's' : ''}`
  }, [resume])

  const initials = useMemo(() => {
    if (user?.name?.trim()) {
      const parts = user.name.trim().split(' ').filter(Boolean)
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      }
      return parts[0].slice(0, 2).toUpperCase()
    }
    if (primaryRole && primaryRole !== 'Professional Profile') {
      const parts = primaryRole.trim().split(' ').filter(Boolean)
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      }
      return parts[0].slice(0, 2).toUpperCase()
    }
    return 'PB'
  }, [user, primaryRole])

  const displayedProjects = useMemo(() => {
    if (!resume?.projects) return []
    return showAllProjects ? resume.projects : resume.projects.slice(0, 3)
  }, [resume, showAllProjects])

  const resumeDisplayName = resolveResumeDisplayName(resume)

  return (
    <AuthenticatedLayout
      currentPath="/resumes"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate ? onNavigate('/resumes') : (window.history.pushState({}, '', '/resumes'), window.dispatchEvent(new PopStateEvent('popstate')))}
            className="hover:text-violet-600 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>&larr;</span>
            <span>Resumes</span>
          </button>
          <span>/</span>
          <span className="text-slate-600 truncate max-w-xs">{resumeDisplayName}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Resume Overview
              </h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Analysis Complete</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Here's the extracted information from your resume.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 bg-white hover:bg-rose-50 border border-rose-200 shadow-xs transition-all cursor-pointer self-start sm:self-auto"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span>Delete Resume</span>
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center mb-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {error}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              The requested resume could not be retrieved or has been removed.
            </p>
            <button
              type="button"
              onClick={() => onNavigate ? onNavigate('/resumes') : (window.history.pushState({}, '', '/resumes'), window.dispatchEvent(new PopStateEvent('popstate')))}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 shadow-sm cursor-pointer"
            >
              Back to Resumes
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-44 bg-white rounded-2xl p-6 border border-slate-100 shadow-xs" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="h-48 bg-white rounded-2xl border border-slate-100" />
                <div className="h-48 bg-white rounded-2xl border border-slate-100" />
              </div>
              <div className="space-y-6">
                <div className="h-64 bg-white rounded-2xl border border-slate-100" />
                <div className="h-48 bg-white rounded-2xl border border-slate-100" />
              </div>
            </div>
          </div>
        ) : resume && !error ? (
          <>
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xl flex items-center justify-center shrink-0 shadow-md shadow-violet-500/20">
                  {initials}
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                    {primaryRole}
                  </h2>

                  {primaryCompany && (
                    <div className="text-sm font-semibold text-slate-600 mt-0.5">
                      {primaryCompany}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-slate-500 mt-2.5">
                    {experienceSummary && (
                      <span className="flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-violet-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                        <span>{experienceSummary}</span>
                      </span>
                    )}

                    {educationSummary && (
                      <span className="flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-violet-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                          <path d="M6 12v5c3 3 9 3 12 0v-5" />
                        </svg>
                        <span>{educationSummary}</span>
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-50 text-violet-700 border border-violet-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
                      <span>Open to Opportunities</span>
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 mt-4 leading-relaxed max-w-3xl">
                    {primaryRole} with verified experience in designing, building, and deploying scalable software systems. Profile enriched with extracted core competencies, project milestones, and hands-on technical proficiencies.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-violet-600 font-mono">
                        &lt;/&gt;
                      </span>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Skills
                      </h3>
                    </div>

                    {allSkills.length > 14 && (
                      <button
                        type="button"
                        onClick={() => setShowAllSkills(!showAllSkills)}
                        className="text-xs font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
                      >
                        {showAllSkills ? 'Show Less' : 'View All →'}
                      </button>
                    )}
                  </div>

                  {allSkills.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No skills extracted from this resume.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {displayedSkills.map((skill, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50/70 text-indigo-700 border border-indigo-100/80 shadow-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      Education
                    </h3>
                  </div>

                  {!resume.education || resume.education.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No education records extracted.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {resume.education.map((edu, idx) => (
                        <div key={idx} className="pb-4 last:pb-0 border-b border-slate-100 last:border-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-slate-900">
                                {edu.degree || 'Degree'} {edu.field ? `in ${edu.field}` : ''}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {edu.institution || 'University / Institution'}
                              </div>
                            </div>
                            {(edu.startDate || edu.endDate) && (
                              <div className="text-xs font-semibold text-slate-400 shrink-0">
                                {edu.startDate ? `${edu.startDate} - ` : ''}{edu.endDate || 'Present'}
                              </div>
                            )}
                          </div>
                          {edu.grade && (
                            <div className="text-xs font-semibold text-emerald-600 mt-1">
                              Grade / CGPA: {edu.grade}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="8" r="7" />
                        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                      </svg>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      Certifications
                    </h3>
                  </div>

                  {!resume.certifications || resume.certifications.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No certifications extracted.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {resume.certifications.map((cert, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {cert.name}
                            </div>
                            {cert.issuer && (
                              <div className="text-xs text-slate-500">
                                {cert.issuer}
                              </div>
                            )}
                          </div>
                          {cert.date && (
                            <div className="text-[11px] font-semibold text-slate-400 shrink-0">
                              {cert.date}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      Experience
                    </h3>
                  </div>

                  {!resume.experience || resume.experience.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No experience records extracted.
                    </p>
                  ) : (
                    <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                      {resume.experience.map((exp, idx) => (
                        <div key={idx} className="relative">
                          <div className="absolute -left-6 top-1.5 w-2.5 h-2.5 rounded-full bg-violet-600 ring-4 ring-white" />

                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-slate-900">
                                {exp.jobTitle || 'Role'}
                              </div>
                              <div className="text-xs font-semibold text-slate-600 mt-0.5">
                                {exp.company || 'Company'}
                                {exp.location ? ` &bull; ${exp.location}` : ''}
                              </div>
                            </div>
                            {(exp.startDate || exp.endDate) && (
                              <div className="text-xs font-semibold text-slate-400 shrink-0">
                                {exp.startDate ? `${exp.startDate} - ` : ''}{exp.endDate || 'Present'}
                              </div>
                            )}
                          </div>

                          {Array.isArray(exp.description) && exp.description.length > 0 && (
                            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                              {exp.description.map((bullet, bIdx) => (
                                <li key={bIdx} className="flex items-start gap-2">
                                  <span className="text-slate-400 leading-tight">&bull;</span>
                                  <span className="leading-relaxed">{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {Array.isArray(exp.technologies) && exp.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {exp.technologies.map((tech, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                        </svg>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Projects
                      </h3>
                    </div>

                    {resume.projects && resume.projects.length > 3 && (
                      <button
                        type="button"
                        onClick={() => setShowAllProjects(!showAllProjects)}
                        className="text-xs font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
                      >
                        {showAllProjects ? 'Show Less' : 'View All →'}
                      </button>
                    )}
                  </div>

                  {!resume.projects || resume.projects.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No projects extracted.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {displayedProjects.map((proj, idx) => (
                        <div
                          key={proj.id || idx}
                          className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 hover:border-violet-200 transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-sm font-bold text-slate-900">
                              {proj.name}
                            </div>
                          </div>

                          {proj.description && (
                            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                              {proj.description}
                            </p>
                          )}

                          {Array.isArray(proj.technologies) && proj.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {proj.technologies.map((tech, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-100"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>

      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Resume"
        message={`Are you sure you want to permanently delete this resume (${resumeDisplayName})? Extracted skills, experience, and project defense associations will be removed.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setShowDeleteModal(false)}
      />
    </AuthenticatedLayout>
  )
}
