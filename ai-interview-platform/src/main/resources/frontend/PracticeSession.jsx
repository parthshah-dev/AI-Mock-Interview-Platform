import React, { useState, useEffect, useCallback } from 'react';

export default function PracticeSession({
  initialTopic = '',
  sourceInterviewId = null,
  token,
  apiClient,
  onBackToDashboard
}) {
  const [stage, setStage] = useState('CONFIG');
  const [topic, setTopic] = useState(initialTopic || '');
  const [selectedSourceId, setSelectedSourceId] = useState(sourceInterviewId || '');
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [session, setSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [summary, setSummary] = useState(null);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = apiClient
        ? await apiClient.get('/api/practice/history')
        : await fetch('/api/practice/history', { headers }).then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          });
      const data = res.data?.data || res.data || res;
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  }, [apiClient, token]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleStartPractice = async () => {
    if (!topic || topic.trim().isEmpty) {
      setError('Please specify a practice topic.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload = {
        topic: topic.trim(),
        questionCount: parseInt(questionCount, 10),
        sourceInterviewId: selectedSourceId ? parseInt(selectedSourceId, 10) : null
      };

      const headers = token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
      const res = apiClient
        ? await apiClient.post('/api/practice/generate', payload)
        : await fetch('/api/practice/generate', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
          }).then(r => {
            if (!r.ok) throw new Error(`Failed to generate practice (HTTP ${r.status})`);
            return r.json();
          });

      const data = res.data?.data || res.data || res;
      setSession(data);
      setCurrentQuestion(data.currentQuestion);
      setAnswerText('');
      setLastEvaluation(null);
      setSummary(null);
      setStage('PRACTICING');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to start practice session');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answerText || answerText.trim().length < 2) {
      setError('Please provide a meaningful answer before submitting.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        practiceSessionId: session.id,
        questionId: currentQuestion.id,
        answerText: answerText.trim()
      };

      const headers = token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
      const res = apiClient
        ? await apiClient.post('/api/practice/evaluate', payload)
        : await fetch('/api/practice/evaluate', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
          }).then(r => {
            if (!r.ok) throw new Error(`Failed to evaluate answer (HTTP ${r.status})`);
            return r.json();
          });

      const data = res.data?.data || res.data || res;
      setLastEvaluation(data.evaluatedQuestion);

      if (data.isSessionCompleted) {
        setSummary(data.summary);
      } else {
        setSession(prev => ({
          ...prev,
          currentQuestionIndex: data.nextQuestion ? data.nextQuestion.questionNumber : prev.currentQuestionIndex
        }));
        setCurrentQuestion(data.nextQuestion);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Answer evaluation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueNext = () => {
    if (summary) {
      setStage('SUMMARY');
      fetchHistory();
    } else {
      setAnswerText('');
      setLastEvaluation(null);
    }
  };

  const loadPastSession = async (sessionId) => {
    setLoading(true);
    setError(null);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = apiClient
        ? await apiClient.get(`/api/practice/${sessionId}`)
        : await fetch(`/api/practice/${sessionId}`, { headers }).then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          });

      const data = res.data?.data || res.data || res;
      setSession(data);
      if (data.status === 'COMPLETED' && data.summary) {
        setSummary(data.summary);
        setStage('SUMMARY');
      } else {
        setCurrentQuestion(data.currentQuestion);
        setLastEvaluation(null);
        setAnswerText('');
        setStage('PRACTICING');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load practice session');
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="w-full max-w-5xl mx-auto p-6 space-y-8 bg-slate-950 text-slate-100 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                ← Analytics Dashboard
              </button>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent mt-1">
            Personalized Practice Engine
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Targeted mini-sessions designed to turn interview gaps into demonstrated mastery
          </p>
        </div>

        {stage !== 'CONFIG' && (
          <button
            onClick={() => setStage('CONFIG')}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg font-medium transition"
          >
            New Practice Session
          </button>
        )}
      </div>

      {error && (
        <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-4 text-rose-300 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-200 text-xs">✕</button>
        </div>
      )}

      {stage === 'CONFIG' && (
        <div className="space-y-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Configure Practice Session
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Target Topic
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. System Design, Spring Boot, SQL Optimization, Redis Caching"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <span className="text-xs text-slate-500 block">
                  Select a topic flagged in your performance analytics or enter a custom technical focus area
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Questions Count
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value={3}>3 Questions (Quick Focus)</option>
                  <option value={5}>5 Questions (Recommended)</option>
                  <option value={7}>7 Questions (Deep Dive)</option>
                  <option value={10}>10 Questions (Comprehensive)</option>
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Source Interview ID (Optional)
                </label>
                <input
                  type="number"
                  value={selectedSourceId}
                  onChange={(e) => setSelectedSourceId(e.target.value)}
                  placeholder="e.g. 15 (links practice to your previous interview context & weaknesses)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleStartPractice}
                  disabled={loading || !topic.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium py-2.5 px-4 rounded-lg transition text-sm flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating Questions...
                    </>
                  ) : (
                    'Generate Practice Questions →'
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Practice Session History
            </h2>

            {historyLoading ? (
              <p className="text-xs text-slate-500">Loading history...</p>
            ) : history.length === 0 ? (
              <p className="text-xs text-slate-500">No practice sessions completed yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Session</th>
                      <th className="py-2.5 px-3">Topic</th>
                      <th className="py-2.5 px-3">Questions</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Score</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {history.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-2.5 px-3 font-semibold text-white">#{h.id}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-200">{h.topic}</td>
                        <td className="py-2.5 px-3">{h.questionCount}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded font-semibold ${
                            h.status === 'COMPLETED' ? 'bg-emerald-950 text-emerald-400' : 'bg-blue-950 text-blue-400'
                          }`}>
                            {h.status}
                          </span>
                        </td>
                        <td className={`py-2.5 px-3 font-bold ${getScoreColorClass(h.overallScore)}`}>
                          {h.overallScore !== null ? `${formatScore(h.overallScore)}%` : 'In Progress'}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => loadPastSession(h.id)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded font-medium transition"
                          >
                            Open Session
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 'PRACTICING' && currentQuestion && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-indigo-950 text-indigo-300 border border-indigo-800 rounded-lg text-xs font-semibold">
                  {session.topic}
                </span>
                <span className="text-xs text-slate-400">
                  Question {currentQuestion.questionNumber} of {session.questionCount}
                </span>
              </div>
              <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentQuestion.questionNumber - (lastEvaluation ? 0 : 1)) / session.questionCount) * 100}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-bold text-white leading-relaxed">
                {currentQuestion.questionText}
              </h2>

              {currentQuestion.expectedAnswerTopics && currentQuestion.expectedAnswerTopics.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs text-slate-500 font-medium">Core Concepts:</span>
                  {currentQuestion.expectedAnswerTopics.map((top, idx) => (
                    <span key={idx} className="text-xs px-2 py-0.5 bg-slate-950 text-slate-400 border border-slate-800 rounded">
                      {top}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {!lastEvaluation ? (
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    Your Technical Answer
                  </label>
                  <textarea
                    rows={7}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Provide a comprehensive technical response explaining reasoning, trade-offs, architecture, and edge cases..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
                    disabled={submitting}
                  />
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>Explain principles thoroughly as in a live technical interview</span>
                    <span>{answerText.length} characters</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={submitting || answerText.trim().length < 2}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg text-sm transition flex items-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Evaluating Answer with AI...
                      </>
                    ) : (
                      'Submit Answer for Evaluation →'
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 pt-4 border-t border-slate-800">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Evaluation Feedback
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 uppercase font-medium">Answer Score:</span>
                    <span className={`text-xl font-extrabold ${getScoreColorClass(lastEvaluation.compositeScore)}`}>
                      {formatScore(lastEvaluation.compositeScore)}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <span className="text-xs text-slate-400 block">Technical (40%)</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(lastEvaluation.technicalScore)}`}>
                      {formatScore(lastEvaluation.technicalScore)}%
                    </span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <span className="text-xs text-slate-400 block">Completeness (25%)</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(lastEvaluation.completenessScore)}`}>
                      {formatScore(lastEvaluation.completenessScore)}%
                    </span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <span className="text-xs text-slate-400 block">Communication (20%)</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(lastEvaluation.communicationScore)}`}>
                      {formatScore(lastEvaluation.communicationScore)}%
                    </span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <span className="text-xs text-slate-400 block">Relevance (15%)</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(lastEvaluation.relevanceScore)}`}>
                      {formatScore(lastEvaluation.relevanceScore)}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Strengths</h4>
                    {lastEvaluation.strengths && lastEvaluation.strengths.length > 0 ? (
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {lastEvaluation.strengths.map((s, idx) => (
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

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Gaps to Address</h4>
                    {lastEvaluation.weaknesses && lastEvaluation.weaknesses.length > 0 ? (
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {lastEvaluation.weaknesses.map((w, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-amber-400">•</span>
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">No major gaps identified</p>
                    )}
                  </div>
                </div>

                {lastEvaluation.idealAnswer && (
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Reference Model Answer</h4>
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                      {lastEvaluation.idealAnswer}
                    </p>
                  </div>
                )}

                <div className="flex justify-end pt-3">
                  <button
                    onClick={handleContinueNext}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-sm transition"
                  >
                    {summary ? 'View Complete Practice Summary →' : 'Continue to Next Question →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 'SUMMARY' && summary && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-5">
              <div>
                <span className="px-2.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded text-xs font-semibold uppercase">
                  Session Completed
                </span>
                <h2 className="text-2xl font-bold text-white mt-1">
                  Practice Assessment Summary: {summary.topic}
                </h2>
                <p className="text-xs text-slate-400">
                  {summary.evaluatedQuestions} of {summary.totalQuestions} questions evaluated
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-400 uppercase font-semibold block">Practice Overall Score</span>
                <span className={`text-4xl font-extrabold ${getScoreColorClass(summary.averageScore)}`}>
                  {formatScore(summary.averageScore)}%
                </span>
              </div>
            </div>

            {summary.scoreBreakdown && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-white">Dimension Breakdown</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-xs text-slate-400 block">Technical</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(summary.scoreBreakdown.technicalAccuracy)}`}>
                      {formatScore(summary.scoreBreakdown.technicalAccuracy)}%
                    </span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-xs text-slate-400 block">Completeness</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(summary.scoreBreakdown.completeness)}`}>
                      {formatScore(summary.scoreBreakdown.completeness)}%
                    </span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-xs text-slate-400 block">Communication</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(summary.scoreBreakdown.communication)}`}>
                      {formatScore(summary.scoreBreakdown.communication)}%
                    </span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-xs text-slate-400 block">Relevance</span>
                    <span className={`text-lg font-bold ${getScoreColorClass(summary.scoreBreakdown.relevance)}`}>
                      {formatScore(summary.scoreBreakdown.relevance)}%
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Demonstrated Strengths</h4>
                {summary.strengths && summary.strengths.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {summary.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-400">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">None identified</p>
                )}
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Target Improvement Points</h4>
                {summary.weaknesses && summary.weaknesses.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {summary.weaknesses.map((weak, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-400">•</span>
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">None identified</p>
                )}
              </div>
            </div>

            {summary.questionFeedback && summary.questionFeedback.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-semibold text-white">Question Review</h3>
                <div className="space-y-3">
                  {summary.questionFeedback.map((q) => (
                    <div key={q.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-semibold text-sm text-slate-200">
                          Q{q.questionNumber}: {q.questionText}
                        </span>
                        <span className={`text-sm font-bold shrink-0 ${getScoreColorClass(q.compositeScore)}`}>
                          {formatScore(q.compositeScore)}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded border border-slate-800/80">
                        <span className="text-slate-500 block mb-1">Your Answer:</span>
                        {q.candidateAnswer}
                      </div>
                      {q.idealAnswer && (
                        <div className="text-xs text-slate-300 bg-indigo-950/20 p-2.5 rounded border border-indigo-900/40">
                          <span className="text-indigo-400 block mb-1 font-semibold">Model Answer:</span>
                          {q.idealAnswer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                onClick={() => setStage('CONFIG')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-medium transition"
              >
                Practice Another Topic
              </button>

              {onBackToDashboard && (
                <button
                  onClick={onBackToDashboard}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition"
                >
                  Return to Performance Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
