import { useState, useEffect, useCallback } from 'react'
import AuthenticatedLayout from '../components/layout/AuthenticatedLayout'
import MatchScoreRing from '../components/match/MatchScoreRing'
import MatchMetricCard from '../components/match/MatchMetricCard'
import SkillChip from '../components/match/SkillChip'
import SourceDocumentCard from '../components/match/SourceDocumentCard'
import CompanyLogo from '../components/common/CompanyLogo'
import { getMatchById } from '../services/matchService'
import { getResumeById, resolveResumeDisplayName } from '../services/resumeService'
import { getJobDescriptionById } from '../services/jobService'
import { fetchCurrentUser } from '../services/dashboardService'
import { getValidAccessToken, clearAuthTokens } from '../services/authService'

export default function MatchReportPage({ matchId, onNavigate }) {
  const [user, setUser] = useState(null)
  const [report, setReport] = useState(null)
  const [resume, setResume] = useState(null)
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [expandedMatching, setExpandedMatching] = useState(false)
  const [expandedMissing, setExpandedMissing] = useState(false)
  const [expandedWeak, setExpandedWeak] = useState(false)
  const [expandedTopics, setExpandedTopics] = useState(false)

  const loadReportData = useCallback(async () => {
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

    if (!matchId) {
      setError('Invalid or missing match report ID.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [userData, reportData] = await Promise.all([
        fetchCurrentUser().catch(() => null),
        getMatchById(matchId),
      ])

      setUser(userData)
      setReport(reportData)

      if (reportData?.resumeId && reportData?.jobDescriptionId) {
        const [resumeData, jobData] = await Promise.all([
          getResumeById(reportData.resumeId).catch(() => null),
          getJobDescriptionById(reportData.jobDescriptionId).catch(() => null),
        ])
        setResume(resumeData)
        setJob(jobData)
      }
    } catch (err) {
      if (err.status === 401) {
        clearAuthTokens()
        if (onNavigate) onNavigate('/login')
        return
      }
      setError(err.message || 'Match report not found or unavailable.')
    } finally {
      setLoading(false)
    }
  }, [matchId, onNavigate])

  useEffect(() => {
    loadReportData()
  }, [loadReportData])

  const formatDate = (dateString) => {
    if (!dateString) return ''
    try {
      const d = new Date(dateString)
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    } catch {
      return ''
    }
  }

  const handlePracticeTopic = (topic) => {
    if (onNavigate) {
      onNavigate('/practice', { topic })
    } else {
      window.history.pushState({ topic }, '', '/practice')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  if (loading) {
    return (
      <AuthenticatedLayout currentPath="/resume-match" onNavigate={onNavigate} user={user}>
        <div className="space-y-6">
          <div className="h-6 w-48 bg-slate-200/80 rounded-lg animate-pulse" />
          <div className="h-10 w-72 bg-slate-200/80 rounded-xl animate-pulse" />
          <div className="h-64 bg-white rounded-3xl border border-slate-100 animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-white rounded-2xl border border-slate-100 animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-white rounded-3xl border border-slate-100 animate-pulse" />
            <div className="h-64 bg-white rounded-3xl border border-slate-100 animate-pulse" />
          </div>
        </div>
      </AuthenticatedLayout>
    )
  }

  if (error || !report) {
    return (
      <AuthenticatedLayout currentPath="/resume-match" onNavigate={onNavigate} user={user}>
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)] text-center max-w-xl mx-auto my-8">
          <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center mb-4">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Match Report Unavailable
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            {error || 'The requested match report could not be found or you do not have permission to view it.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('/resume-match')}
            className="px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 cursor-pointer inline-flex items-center gap-2"
          >
            <span>&larr;</span>
            <span>Back to Matching</span>
          </button>
        </div>
      </AuthenticatedLayout>
    )
  }

  const jobTitle = report.jobTitle || job?.jobTitle || 'Target Position'
  const companyName = job?.company || 'Company'
  const experienceText = job?.yearsOfExperience || job?.experienceLevel || 'Experience specified in JD'
  const resumeDisplayName = resume ? resolveResumeDisplayName(resume) : 'Resume.pdf'

  const matchingSkillsList = report.matchingSkills || []
  const missingSkillsList = report.missingSkills || []
  const weakAreasList = report.weakAreas || []
  const topicsList = report.recommendedPreparationTopics || []

  const displayedMatching = expandedMatching ? matchingSkillsList : matchingSkillsList.slice(0, 16)
  const displayedMissing = expandedMissing ? missingSkillsList : missingSkillsList.slice(0, 12)
  const displayedWeak = expandedWeak ? weakAreasList : weakAreasList.slice(0, 5)
  const displayedTopics = expandedTopics ? topicsList : topicsList.slice(0, 6)

  return (
    <AuthenticatedLayout
      currentPath="/resume-match"
      onNavigate={onNavigate}
      user={user}
    >
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-2">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/resume-match')}
              className="hover:text-violet-600 transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>&larr;</span>
              <span>Resume-JD Matching</span>
            </button>
            <span>/</span>
            <span className="text-slate-600 truncate max-w-xs">{jobTitle}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Match Report
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <svg className="w-3 h-3 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Completed</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                Detailed analysis of how your resume matches this job description.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/resume-match')}
              className="self-start sm:self-auto px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-violet-600 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <span>&larr;</span>
              <span>Back to Matching</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)] flex flex-col md:flex-row items-center gap-8">
          <div className="shrink-0 flex justify-center">
            <MatchScoreRing score={report.overallScore} size="lg" showBadge={true} />
          </div>

          <div className="flex-1 min-w-0 border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-8">
            <div className="flex items-start gap-4 mb-4">
              <CompanyLogo company={companyName} className="w-12 h-12" />
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
                  {jobTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-semibold text-slate-500">
                  <span className="text-slate-800">{companyName}</span>
                  <span className="text-slate-300">•</span>
                  <span>{experienceText}</span>
                  {job?.createdAt && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span>Added {formatDate(job.createdAt)}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {job?.originalJobDescription
                ? (job.originalJobDescription.length > 220
                    ? `${job.originalJobDescription.slice(0, 220).trim()}...`
                    : job.originalJobDescription)
                : 'Automated evaluation across required technical competencies, domain topics, work experience, and educational background.'}
            </p>

            {report.scoreBreakdown && (
              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Required Skills</div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{Math.round(report.scoreBreakdown.requiredSkills)}%</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technical Topics</div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{Math.round(report.scoreBreakdown.technicalTopics)}%</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Experience</div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{Math.round(report.scoreBreakdown.experience)}%</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Preferred Skills</div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{Math.round(report.scoreBreakdown.preferredSkills)}%</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Education</div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{Math.round(report.scoreBreakdown.education)}%</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <MatchMetricCard
            type="matching"
            count={matchingSkillsList.length}
            label="Matching Skills"
          />
          <MatchMetricCard
            type="missing"
            count={missingSkillsList.length}
            label="Missing Skills"
          />
          <MatchMetricCard
            type="weak"
            count={weakAreasList.length}
            label="Weak Areas"
          />
          <MatchMetricCard
            type="topics"
            count={topicsList.length}
            label="Preparation Topics"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Matching Skills ({matchingSkillsList.length})
                  </h3>
                </div>

                {matchingSkillsList.length > 16 && (
                  <button
                    type="button"
                    onClick={() => setExpandedMatching(!expandedMatching)}
                    className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
                  >
                    {expandedMatching ? 'Show Less' : 'View All →'}
                  </button>
                )}
              </div>

              {matchingSkillsList.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No direct matching skills identified for this position.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {displayedMatching.map((item, index) => (
                    <SkillChip
                      key={`${item.skill}-${index}`}
                      skill={item}
                      variant="matching"
                      context={item.evidence}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Weak Areas ({weakAreasList.length})
                  </h3>
                </div>

                {weakAreasList.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setExpandedWeak(!expandedWeak)}
                    className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
                  >
                    {expandedWeak ? 'Show Less' : 'View Details →'}
                  </button>
                )}
              </div>

              {weakAreasList.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-xs font-semibold text-emerald-700">
                  No significant weak areas identified for this role!
                </div>
              ) : (
                <ul className="space-y-3">
                  {displayedWeak.map((area, index) => (
                    <li key={index} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span className="leading-relaxed">{area}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Missing Skills ({missingSkillsList.length})
                  </h3>
                </div>

                {missingSkillsList.length > 12 && (
                  <button
                    type="button"
                    onClick={() => setExpandedMissing(!expandedMissing)}
                    className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
                  >
                    {expandedMissing ? 'Show Less' : 'View All →'}
                  </button>
                )}
              </div>

              {missingSkillsList.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-xs font-semibold text-emerald-700">
                  Great match! All key required skills were identified in your profile.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {displayedMissing.map((item, index) => (
                    <SkillChip
                      key={`${item.skill}-${index}`}
                      skill={item}
                      variant="missing"
                      reason={item.reason}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_14px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Recommended Preparation Topics ({topicsList.length})
                  </h3>
                </div>

                {topicsList.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setExpandedTopics(!expandedTopics)}
                    className="text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline cursor-pointer"
                  >
                    {expandedTopics ? 'Show Less' : 'View All →'}
                  </button>
                )}
              </div>

              {topicsList.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No additional preparation topics flagged for this profile.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {displayedTopics.map((topic, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-2xl bg-slate-50/70 border border-slate-100 hover:border-violet-200 hover:bg-violet-50/30 transition-all flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-violet-500 shrink-0" />
                        <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                          {topic}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePracticeTopic(topic)}
                        className="text-[11px] font-bold text-violet-600 hover:text-violet-800 shrink-0 cursor-pointer flex items-center gap-1 opacity-90 group-hover:opacity-100"
                        title={`Practice ${topic}`}
                      >
                        <span>Practice</span>
                        <span>&rarr;</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-4">
            Resume and Job Description
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SourceDocumentCard
              type="resume"
              title={resumeDisplayName}
              subtitle="Resume Used"
              dateText={resume?.createdAt ? `Analyzed on ${formatDate(resume.createdAt)}` : 'Analyzed'}
              targetId={report.resumeId}
              onNavigate={onNavigate}
            />

            <SourceDocumentCard
              type="job"
              title={jobTitle}
              subtitle={companyName}
              dateText={job?.createdAt ? `Added on ${formatDate(job.createdAt)}` : 'Job Description'}
              targetId={report.jobDescriptionId}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  )
}
