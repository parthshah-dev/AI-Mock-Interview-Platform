import React, { useState, useEffect, useCallback } from 'react';

export default function AnalyticsDashboard({
  apiClient,
  token,
  onSelectInterview,
  onStartPractice
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [selectedInterviewId, setSelectedInterviewId] = useState(null);
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [usageInfo, setUsageInfo] = useState(null);

  const fetchUsage = useCallback(async () => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = apiClient
        ? await apiClient.get('/api/usage/mocks')
        : await fetch('/api/usage/mocks', { headers }).then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          });
      const data = res.data?.data || res.data || res;
      setUsageInfo(data);
    } catch (e) {}
  }, [apiClient, token]);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = apiClient
        ? await apiClient.get('/api/analytics/me')
        : await fetch('/api/analytics/me', { headers }).then(res => {
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            return res.json();
          });
      
      const data = response.data?.data || response.data || response;
      setAnalytics(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  useEffect(() => {
    fetchAnalytics();
    fetchUsage();
  }, [fetchAnalytics, fetchUsage]);

  const loadInterviewReport = async (interviewId) => {
    setSelectedInterviewId(interviewId);
    setReportLoading(true);
    setReportError(null);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = apiClient
        ? await apiClient.get(`/api/interviews/${interviewId}/report`)
        : await fetch(`/api/interviews/${interviewId}/report`, { headers }).then(res => {
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            return res.json();
          });

      const data = response.data?.data || response.data || response;
      setReport(data);
      if (onSelectInterview) {
        onSelectInterview(interviewId);
      }
    } catch (err) {
      setReportError(err.response?.data?.message || err.message || 'Failed to load interview report');
    } finally {
      setReportLoading(false);
    }
  };

  const closeReport = () => {
    setSelectedInterviewId(null);
    setReport(null);
    setReportError(null);
  };

  const formatScore = (val) => {
    if (val === null || val === undefined) return 'N/A';
    return Number(val).toFixed(1);
  };

  const getScoreColorClass = (val) => {
    if (val === null || val === undefined) return 'text-slate-400';
    if (val >= 80) return 'text-emerald-400';
    if (val >= 65) return 'text-blue-400';
    if (val >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getScoreBgClass = (val) => {
    if (val === null || val === undefined) return 'bg-slate-700';
    if (val >= 80) return 'bg-emerald-500';
    if (val >= 65) return 'bg-blue-500';
    if (val >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto p-6 space-y-6 animate-pulse">
        <div className="h-10 bg-slate-800 rounded-lg w-1/4"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-800 rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-800 rounded-xl"></div>
          <div className="h-80 bg-slate-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-7xl mx-auto p-6">
        <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-6 text-center space-y-4">
          <p className="text-rose-300 font-medium">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition font-medium text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const breakdown = analytics?.scoreBreakdown || {};
  const trends = analytics?.performanceTrend || [];
  const topicPerf = analytics?.topicPerformance || [];
  const recurringStrengths = analytics?.recurringStrengths || [];
  const recurringWeaknesses = analytics?.recurringWeaknesses || [];
  const recommendations = analytics?.improvementRecommendations || [];
  const history = analytics?.history || [];

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-8 bg-slate-950 text-slate-100 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
            Interview Analytics & Performance
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Track evaluation metrics, topic proficiency, and progress across sessions
          </p>
        </div>
        <div className="flex items-center gap-3">
          {usageInfo && (
            <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
              usageInfo.unlimited
                ? 'bg-emerald-950/60 border-emerald-700/50 text-emerald-300'
                : usageInfo.remaining === 0
                ? 'bg-rose-950/60 border-rose-800 text-rose-300'
                : 'bg-indigo-950/60 border-indigo-700/50 text-indigo-300'
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                usageInfo.unlimited ? 'bg-emerald-400' : usageInfo.remaining === 0 ? 'bg-rose-400' : 'bg-indigo-400'
              }`}></span>
              {usageInfo.mode === 'PERSONAL_KEY'
                ? 'Personal Gemini key active. Mock-start limit does not apply.'
                : usageInfo.unlimited
                ? 'Unlimited Mock Interviews'
                : `Mock Interviews: ${usageInfo.used} of ${usageInfo.limit} used`}
            </div>
          )}
          <button
            onClick={() => {
              fetchAnalytics();
              fetchUsage();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Interviews</span>
          <div className="mt-2 text-3xl font-extrabold text-white">{summary.totalInterviews ?? 0}</div>
          <div className="text-xs text-slate-500 mt-1 flex gap-2">
            <span>{summary.completedInterviews ?? 0} completed</span>
            <span>•</span>
            <span>{summary.inProgressInterviews ?? 0} active</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Average Score</span>
          <div className={`mt-2 text-3xl font-extrabold ${getScoreColorClass(summary.averageScore)}`}>
            {summary.averageScore !== null ? `${formatScore(summary.averageScore)}` : 'N/A'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Deterministic composite score</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Best Score</span>
          <div className={`mt-2 text-3xl font-extrabold ${getScoreColorClass(summary.bestScore)}`}>
            {summary.bestScore !== null ? `${formatScore(summary.bestScore)}` : 'N/A'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Highest evaluated interview</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Latest Score</span>
          <div className={`mt-2 text-3xl font-extrabold ${getScoreColorClass(summary.latestScore)}`}>
            {summary.latestScore !== null ? `${formatScore(summary.latestScore)}` : 'N/A'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Most recent valid evaluation</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Evaluations</span>
          <div className="mt-2 text-3xl font-extrabold text-white">{summary.evaluatedQuestions ?? 0}</div>
          <div className="text-xs text-slate-500 mt-1">
            of {summary.totalQuestions ?? 0} total questions evaluated
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                Performance Trend
              </h2>
              <span className="text-xs text-slate-400">Chronological score trajectory</span>
            </div>

            {trends.length === 0 ? (
              <div className="h-56 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-slate-800 rounded-lg">
                <svg className="w-10 h-10 mb-2 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                No completed evaluations to plot yet
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative h-48 w-full pt-4">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                    <line x1="0" y1="0" x2="500" y2="0" stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="0" y1="75" x2="500" y2="75" stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="0" y1="150" x2="500" y2="150" stroke="#475569" strokeWidth="1" />

                    <polyline
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={trends
                        .map((t, idx) => {
                          const x = trends.length === 1 ? 250 : (idx / (trends.length - 1)) * 480 + 10;
                          const y = 150 - ((t.score ?? 0) / 100) * 140 - 5;
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />

                    {trends.map((t, idx) => {
                      const x = trends.length === 1 ? 250 : (idx / (trends.length - 1)) * 480 + 10;
                      const y = 150 - ((t.score ?? 0) / 100) * 140 - 5;
                      return (
                        <g key={idx} className="cursor-pointer" onClick={() => loadInterviewReport(t.interviewId)}>
                          <circle cx={x} cy={y} r="5" fill="#818cf8" stroke="#1e1b4b" strokeWidth="2" />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="flex justify-between text-xs text-slate-400 px-2 overflow-x-auto">
                  {trends.map((t, idx) => (
                    <div
                      key={idx}
                      onClick={() => loadInterviewReport(t.interviewId)}
                      className="cursor-pointer hover:text-indigo-300 transition text-center px-1"
                    >
                      <div className="font-semibold text-slate-200">{formatScore(t.score)}</div>
                      <div>{t.date || `#${t.interviewId}`}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
                Core Dimensions Breakdown
              </h2>
              <span className="text-xs text-slate-400">Module 7 rubric evaluation criteria</span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5 font-medium">
                  <span className="text-slate-300">Technical Accuracy (40%)</span>
                  <span className={getScoreColorClass(breakdown.technicalAccuracy)}>
                    {formatScore(breakdown.technicalAccuracy)}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${getScoreBgClass(breakdown.technicalAccuracy)}`}
                    style={{ width: `${Math.min(breakdown.technicalAccuracy ?? 0, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5 font-medium">
                  <span className="text-slate-300">Completeness (25%)</span>
                  <span className={getScoreColorClass(breakdown.completeness)}>
                    {formatScore(breakdown.completeness)}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${getScoreBgClass(breakdown.completeness)}`}
                    style={{ width: `${Math.min(breakdown.completeness ?? 0, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5 font-medium">
                  <span className="text-slate-300">Communication (20%)</span>
                  <span className={getScoreColorClass(breakdown.communication)}>
                    {formatScore(breakdown.communication)}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${getScoreBgClass(breakdown.communication)}`}
                    style={{ width: `${Math.min(breakdown.communication ?? 0, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5 font-medium">
                  <span className="text-slate-300">Relevance (15%)</span>
                  <span className={getScoreColorClass(breakdown.relevance)}>
                    {formatScore(breakdown.relevance)}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${getScoreBgClass(breakdown.relevance)}`}
                    style={{ width: `${Math.min(breakdown.relevance ?? 0, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Topic-Wise Performance
        </h2>

        {topicPerf.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No topic performance data available yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topicPerf.map((t, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800/80 rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-slate-200 text-sm truncate mr-2">{t.topic}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded font-medium ${
                      t.performanceClassification === 'STRONG'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : t.performanceClassification === 'NEEDS_PRACTICE'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800'
                        : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}
                  >
                    {t.performanceClassification?.replace('_', ' ') || 'EVALUATED'}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-1">
                  <span className={`text-2xl font-bold ${getScoreColorClass(t.score)}`}>
                    {formatScore(t.score)}%
                  </span>
                  <span className="text-xs text-slate-500">
                    {t.questionCount} {t.questionCount === 1 ? 'question' : 'questions'}
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${getScoreBgClass(t.score)}`}
                    style={{ width: `${Math.min(t.score ?? 0, 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            Recurring Strengths
          </h2>
          {recurringStrengths.length === 0 ? (
            <p className="text-sm text-slate-500">No strengths identified yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {recurringStrengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Areas for Growth
          </h2>
          {recurringWeaknesses.length === 0 ? (
            <p className="text-sm text-slate-500">No recurring weaknesses found.</p>
          ) : (
            <ul className="space-y-2.5">
              {recurringWeaknesses.map((weak, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <span className="text-amber-400 mt-0.5">•</span>
                  <span>{weak}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Personalized Improvement Recommendations
        </h2>
        {recommendations.length === 0 ? (
          <p className="text-sm text-slate-500">No improvement recommendations at this time.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-white text-sm">{rec.topic}</span>
                  {rec.score !== null && rec.score !== undefined && (
                    <span className={`text-xs font-bold ${getScoreColorClass(rec.score)}`}>
                      {formatScore(rec.score)}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{rec.reason}</p>
                {onStartPractice && (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => onStartPractice(rec.topic)}
                      className="px-2.5 py-1 bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs rounded font-medium transition"
                    >
                      Practice Topic →
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Interview History
        </h2>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No previous interview sessions found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {history.map((sess) => (
                  <tr key={sess.interviewId} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 font-medium text-white">
                      {sess.role || 'Interview'}
                      {sess.projectName && (
                        <span className="block text-xs text-indigo-400 mt-0.5 font-normal">Project: {sess.projectName}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {sess.interviewType === 'PROJECT_DEFENSE' ? (
                        <span className="px-2 py-0.5 bg-indigo-900/60 text-indigo-300 rounded border border-indigo-700/50 font-medium">Defense</span>
                      ) : (
                        sess.interviewType
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">{sess.difficulty}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-medium ${
                          sess.status === 'COMPLETED'
                            ? 'bg-emerald-950 text-emerald-400'
                            : sess.status === 'IN_PROGRESS'
                            ? 'bg-blue-950 text-blue-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {sess.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">{sess.date || 'N/A'}</td>
                    <td className="py-3 px-4 font-semibold">
                      <span className={getScoreColorClass(sess.overallScore)}>
                        {sess.overallScore !== null ? `${formatScore(sess.overallScore)}%` : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => loadInterviewReport(sess.interviewId)}
                        className="px-3 py-1 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded text-xs font-medium transition"
                      >
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedInterviewId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Interview Report #{selectedInterviewId}
                </h3>
                {report && (
                  <p className="text-xs text-slate-400 mt-1">
                    {report.role} • {report.interviewType} ({report.difficulty})
                    {report.projectName && ` • Project: ${report.projectName}`}
                  </p>
                )}
              </div>
              <button
                onClick={closeReport}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {reportLoading ? (
              <div className="h-64 flex items-center justify-center text-slate-400 animate-pulse">
                Loading session report...
              </div>
            ) : reportError ? (
              <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-4 text-rose-300 text-sm">
                {reportError}
              </div>
            ) : report ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 block uppercase">Overall Score</span>
                    <span className={`text-2xl font-bold ${getScoreColorClass(report.overallScore)}`}>
                      {report.overallScore !== null ? `${formatScore(report.overallScore)}%` : 'Incomplete'}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 block uppercase">Evaluated Turns</span>
                    <span className="text-2xl font-bold text-white">
                      {report.evaluatedQuestions} / {report.totalQuestions}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 block uppercase">Pending Evaluations</span>
                    <span className="text-2xl font-bold text-amber-400">
                      {report.pendingEvaluations ?? 0}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 block uppercase">Session Status</span>
                    <span className="text-sm font-semibold text-emerald-400 block mt-1">
                      {report.status}
                    </span>
                  </div>
                </div>

                {report.pendingEvaluations > 0 && (
                  <div className="bg-amber-950/30 border border-amber-800/60 rounded-xl p-4 text-xs text-amber-300 flex items-center gap-2">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>
                      Evaluation is currently in progress for {report.pendingEvaluations} answer(s).
                      Scores shown are provisional until processing completes.
                    </span>
                  </div>
                )}

                {report.scoreBreakdown && (
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                    <h4 className="text-sm font-semibold text-white">Rubric Dimensions</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                      <div className="p-3 bg-slate-900 rounded-lg">
                        <span className="text-xs text-slate-400 block">Technical</span>
                        <span className={`text-lg font-bold ${getScoreColorClass(report.scoreBreakdown.technicalAccuracy)}`}>
                          {formatScore(report.scoreBreakdown.technicalAccuracy)}%
                        </span>
                      </div>
                      <div className="p-3 bg-slate-900 rounded-lg">
                        <span className="text-xs text-slate-400 block">Completeness</span>
                        <span className={`text-lg font-bold ${getScoreColorClass(report.scoreBreakdown.completeness)}`}>
                          {formatScore(report.scoreBreakdown.completeness)}%
                        </span>
                      </div>
                      <div className="p-3 bg-slate-900 rounded-lg">
                        <span className="text-xs text-slate-400 block">Communication</span>
                        <span className={`text-lg font-bold ${getScoreColorClass(report.scoreBreakdown.communication)}`}>
                          {formatScore(report.scoreBreakdown.communication)}%
                        </span>
                      </div>
                      <div className="p-3 bg-slate-900 rounded-lg">
                        <span className="text-xs text-slate-400 block">Relevance</span>
                        <span className={`text-lg font-bold ${getScoreColorClass(report.scoreBreakdown.relevance)}`}>
                          {formatScore(report.scoreBreakdown.relevance)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {report.topicPerformance && report.topicPerformance.length > 0 && (
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                    <h4 className="text-sm font-semibold text-white">Topic Performance</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {report.topicPerformance.map((tp, idx) => (
                        <div key={idx} className="bg-slate-900 p-3 rounded-lg flex justify-between items-center">
                          <div>
                            <span className="text-sm font-medium text-slate-200 block">{tp.topic}</span>
                            <span className="text-xs text-slate-400">{tp.questionCount} question(s)</span>
                          </div>
                          <span className={`text-lg font-bold ${getScoreColorClass(tp.score)}`}>
                            {formatScore(tp.score)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h4 className="text-sm font-semibold text-emerald-400">Strengths</h4>
                    {report.strengths && report.strengths.length > 0 ? (
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {report.strengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-emerald-400">•</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">None identified</p>
                    )}
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h4 className="text-sm font-semibold text-amber-400">Weaknesses</h4>
                    {report.weaknesses && report.weaknesses.length > 0 ? (
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {report.weaknesses.map((w, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-amber-400">•</span>
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">None identified</p>
                    )}
                  </div>
                </div>

                {report.improvementRecommendations && report.improvementRecommendations.length > 0 && (
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h4 className="text-sm font-semibold text-blue-400">Target Recommendations</h4>
                    <div className="space-y-2">
                      {report.improvementRecommendations.map((rec, idx) => (
                        <div key={idx} className="bg-slate-900 p-3 rounded-lg text-xs space-y-1">
                          <span className="font-semibold text-slate-200">{rec.topic}</span>
                          <p className="text-slate-400">{rec.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
