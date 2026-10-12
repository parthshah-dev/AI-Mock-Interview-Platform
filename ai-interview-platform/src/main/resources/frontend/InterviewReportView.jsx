import React, { useState, useEffect, useCallback } from 'react';

export default function InterviewReportView({
  interviewId,
  token,
  apiClient,
  onBack
}) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReport = useCallback(async () => {
    if (!interviewId) return;
    setLoading(true);
    setError(null);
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
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load report');
    } finally {
      setLoading(false);
    }
  }, [interviewId, apiClient, token]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const formatScore = (val) => {
    if (val === null || val === undefined) return 'N/A';
    return Number(val).toFixed(1);
  };

  const getScoreColor = (val) => {
    if (val === null || val === undefined) return 'text-slate-400';
    if (val >= 80) return 'text-emerald-400';
    if (val >= 65) return 'text-blue-400';
    if (val >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto p-6 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/3"></div>
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-800 rounded-xl"></div>
          ))}
        </div>
        <div className="h-64 bg-slate-800 rounded-xl"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-5xl mx-auto p-6">
        <div className="bg-rose-950/40 border border-rose-800 rounded-xl p-6 text-center space-y-4">
          <p className="text-rose-300">{error}</p>
          <div className="flex justify-center gap-3">
            {onBack && (
              <button onClick={onBack} className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm">
                Go Back
              </button>
            )}
            <button onClick={fetchReport} className="px-4 py-2 bg-rose-600 text-white rounded-lg text-sm">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="w-full max-w-5xl mx-auto p-6 space-y-8 bg-slate-950 text-slate-100 min-h-screen">
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <div>
          {onBack && (
            <button
              onClick={onBack}
              className="text-xs text-indigo-400 hover:text-indigo-300 mb-2 flex items-center gap-1 font-medium"
            >
              ← Back to Dashboard
            </button>
          )}
          <h1 className="text-2xl font-bold text-white">
            Interview Assessment Report #{report.interviewId}
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {report.role} • {report.interviewType} • {report.difficulty}
          </p>
          {report.projectName && (
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-700/50 text-indigo-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
              Project Under Defense: {report.projectName}
            </div>
          )}
        </div>
        <button
          onClick={fetchReport}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 uppercase font-medium">Overall Score</span>
          <div className={`mt-2 text-3xl font-extrabold ${getScoreColor(report.overallScore)}`}>
            {report.overallScore !== null ? `${formatScore(report.overallScore)}%` : 'Incomplete'}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 uppercase font-medium">Turn Progress</span>
          <div className="mt-2 text-3xl font-extrabold text-white">
            {report.evaluatedQuestions} / {report.totalQuestions}
          </div>
          <div className="text-xs text-slate-500 mt-1">Evaluated questions</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 uppercase font-medium">Pending Queue</span>
          <div className="mt-2 text-3xl font-extrabold text-amber-400">
            {report.pendingEvaluations ?? 0}
          </div>
          <div className="text-xs text-slate-500 mt-1">Under AI evaluation</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 uppercase font-medium">Status</span>
          <div className="mt-2 text-lg font-bold text-emerald-400">
            {report.status}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {report.completedAt ? new Date(report.completedAt).toLocaleDateString() : 'Active'}
          </div>
        </div>
      </div>

      {report.pendingEvaluations > 0 && (
        <div className="bg-amber-950/30 border border-amber-800/60 rounded-xl p-4 text-xs text-amber-300 flex items-center gap-3">
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <span className="font-semibold block">Provisional Score Notice</span>
            Evaluation processing is currently underway for {report.pendingEvaluations} answer(s).
            The overall score will update dynamically as each turn finishes evaluation.
          </div>
        </div>
      )}

      {report.scoreBreakdown && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Four-Dimension Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800/80">
              <span className="text-xs text-slate-400 block font-medium">Technical Accuracy (40%)</span>
              <span className={`text-2xl font-bold mt-1 block ${getScoreColor(report.scoreBreakdown.technicalAccuracy)}`}>
                {formatScore(report.scoreBreakdown.technicalAccuracy)}%
              </span>
            </div>
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800/80">
              <span className="text-xs text-slate-400 block font-medium">Completeness (25%)</span>
              <span className={`text-2xl font-bold mt-1 block ${getScoreColor(report.scoreBreakdown.completeness)}`}>
                {formatScore(report.scoreBreakdown.completeness)}%
              </span>
            </div>
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800/80">
              <span className="text-xs text-slate-400 block font-medium">Communication (20%)</span>
              <span className={`text-2xl font-bold mt-1 block ${getScoreColor(report.scoreBreakdown.communication)}`}>
                {formatScore(report.scoreBreakdown.communication)}%
              </span>
            </div>
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800/80">
              <span className="text-xs text-slate-400 block font-medium">Relevance (15%)</span>
              <span className={`text-2xl font-bold mt-1 block ${getScoreColor(report.scoreBreakdown.relevance)}`}>
                {formatScore(report.scoreBreakdown.relevance)}%
              </span>
            </div>
          </div>
        </div>
      )}

      {report.topicPerformance && report.topicPerformance.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Topic Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.topicPerformance.map((tp, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white">{tp.topic}</h3>
                  <span className="text-xs text-slate-400">{tp.questionCount} question(s) evaluated</span>
                </div>
                <div className="text-right">
                  <span className={`text-xl font-bold ${getScoreColor(tp.score)}`}>
                    {formatScore(tp.score)}%
                  </span>
                  <span className="text-xs block text-slate-500 font-medium">
                    {tp.performanceClassification?.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-emerald-400">Strengths</h2>
          {report.strengths && report.strengths.length > 0 ? (
            <ul className="space-y-2 text-sm text-slate-300">
              {report.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No strengths recorded.</p>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-amber-400">Weaknesses</h2>
          {report.weaknesses && report.weaknesses.length > 0 ? (
            <ul className="space-y-2 text-sm text-slate-300">
              {report.weaknesses.map((weak, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-400">•</span>
                  <span>{weak}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No weaknesses recorded.</p>
          )}
        </div>
      </div>

      {report.improvementRecommendations && report.improvementRecommendations.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-blue-400">Improvement Recommendations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.improvementRecommendations.map((rec, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-1">
                <span className="text-sm font-semibold text-white">{rec.topic}</span>
                <p className="text-xs text-slate-400">{rec.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
