import React, { useState, useEffect, useCallback, useRef } from 'react';
import InterviewReportView from './InterviewReportView';

export default function ProjectDefenseView({
  token,
  apiClient,
  onBackToDashboard
}) {
  const [stage, setStage] = useState('PROJECT_SELECTION');
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [difficulty, setDifficulty] = useState('HARD');
  const [questionCount, setQuestionCount] = useState(5);

  const [usageInfo, setUsageInfo] = useState(null);
  const [usageLoading, setUsageLoading] = useState(false);

  const [session, setSession] = useState(null);
  const [currentTurnNumber, setCurrentTurnNumber] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [turnHistory, setTurnHistory] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);

  const fetchUsage = useCallback(async () => {
    setUsageLoading(true);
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
    } catch (err) {
      console.error(err);
    } finally {
      setUsageLoading(false);
    }
  }, [apiClient, token]);

  const fetchProjects = useCallback(async () => {
    setProjectsLoading(true);
    setError(null);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = apiClient
        ? await apiClient.get('/api/interviews/project-defense/projects')
        : await fetch('/api/interviews/project-defense/projects', { headers }).then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          });
      const data = res.data?.data || res.data || res;
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load projects');
    } finally {
      setProjectsLoading(false);
    }
  }, [apiClient, token]);

  useEffect(() => {
    fetchProjects();
    fetchUsage();
  }, [fetchProjects, fetchUsage]);

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setStage('SETUP');
    setError(null);
  };

  const handleStartDefense = async () => {
    if (!selectedProject) return;
    setStarting(true);
    setError(null);
    try {
      const payload = {
        resumeId: selectedProject.resumeId,
        projectId: selectedProject.projectId,
        difficulty: difficulty,
        questionCount: parseInt(questionCount, 10)
      };

      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };

      const res = apiClient
        ? await apiClient.post('/api/interviews/project-defense/start', payload)
        : await fetch('/api/interviews/project-defense/start', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
          }).then(async r => {
            const data = await r.json();
            if (!r.ok) throw new Error(data.message || `HTTP ${r.status}`);
            return data;
          });

      const sessionData = res.data?.data || res.data || res;
      setSession(sessionData);
      setCurrentQuestion(sessionData.firstQuestion || '');
      setCurrentTurnNumber(sessionData.currentTurn || 1);
      setTurnHistory([]);
      setStage('DEFENSE_SESSION');
      fetchUsage();
    } catch (err) {
      fetchUsage();
      const serverMsg = err.response?.data?.message || err.message || 'Failed to start Project Defense';
      setError(serverMsg);
    } finally {
      setStarting(false);
    }
  };

  const startVoiceRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      setRecordingTime(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setError('Could not access microphone: ' + (err.message || 'Permission denied'));
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
  };

  const resetRecording = () => {
    if (isRecording) {
      stopVoiceRecording();
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
  };

  const handleSubmitTextTurn = async () => {
    if (!answerText || !answerText.trim()) {
      setError('Please provide an answer before submitting.');
      return;
    }
    if (!session?.sessionId) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        answerText: answerText.trim(),
        turnNumber: currentTurnNumber
      };

      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };

      const res = apiClient
        ? await apiClient.post(`/api/interviews/${session.sessionId}/turns`, payload)
        : await fetch(`/api/interviews/${session.sessionId}/turns`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
          }).then(async r => {
            const data = await r.json();
            if (!r.ok) throw new Error(data.message || `HTTP ${r.status}`);
            return data;
          });

      const turnResult = res.data?.data || res.data || res;
      handleTurnSuccess(turnResult, answerText.trim());
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAudioTurn = async () => {
    if (!audioBlob) {
      setError('No audio recorded.');
      return;
    }
    if (!session?.sessionId) return;

    setSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'turn-answer.webm');
      formData.append('turnNumber', currentTurnNumber);

      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = apiClient
        ? await apiClient.post(`/api/interviews/${session.sessionId}/audio-answer`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
        : await fetch(`/api/interviews/${session.sessionId}/audio-answer`, {
            method: 'POST',
            headers,
            body: formData
          }).then(async r => {
            const data = await r.json();
            if (!r.ok) throw new Error(data.message || `HTTP ${r.status}`);
            return data;
          });

      const audioResult = res.data?.data || res.data || res;
      const recognized = audioResult.transcription || '(Voice Answer Submitted)';
      resetRecording();
      handleTurnSuccess(audioResult, recognized);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit audio answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTurnSuccess = (turnResult, submittedAnswer) => {
    setTurnHistory((prev) => [
      ...prev,
      {
        turnNumber: currentTurnNumber,
        question: currentQuestion,
        answer: submittedAnswer
      }
    ]);
    setAnswerText('');

    if (turnResult.completed || turnResult.status === 'COMPLETED' || !turnResult.nextQuestion) {
      setStage('COMPLETED');
    } else {
      setCurrentTurnNumber(turnResult.currentTurn || currentTurnNumber + 1);
      setCurrentQuestion(turnResult.nextQuestion || '');
    }
  };

  const formatSeconds = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (stage === 'COMPLETED') {
    return (
      <div className="w-full max-w-5xl mx-auto p-6 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-3xl font-bold">
            ✓
          </div>
          <h2 className="text-3xl font-extrabold text-white">Project Defense Completed</h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm leading-relaxed">
            You successfully completed the project defense for{' '}
            <span className="text-indigo-400 font-semibold">{selectedProject?.name}</span>.
            AI answer evaluations have been recorded and your performance analytics are available.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setStage('REPORT')}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-indigo-600/20"
            >
              View Assessment Report
            </button>
            <button
              onClick={() => {
                setSelectedProject(null);
                setSession(null);
                setTurnHistory([]);
                setStage('PROJECT_SELECTION');
              }}
              className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-semibold transition"
            >
              Defend Another Project
            </button>
            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="px-6 py-2.5 bg-transparent border border-slate-700 hover:bg-slate-800/50 text-slate-400 hover:text-white rounded-xl text-sm font-semibold transition"
              >
                Return to Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'REPORT' && session?.sessionId) {
    return (
      <InterviewReportView
        interviewId={session.sessionId}
        token={token}
        apiClient={apiClient}
        onBack={() => setStage('COMPLETED')}
      />
    );
  }

  if (stage === 'DEFENSE_SESSION') {
    const totalQ = session?.questionCount || questionCount;
    const progressPercent = Math.min(Math.round(((currentTurnNumber - 1) / totalQ) * 100), 100);

    return (
      <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-950 text-indigo-400 border border-indigo-700/50">
                Project Defense
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
                {session?.difficulty || difficulty}
              </span>
            </div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              Defending: <span className="text-indigo-300">{selectedProject?.name}</span>
            </h1>
          </div>
          <div className="text-right">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">
              Progress
            </span>
            <span className="text-lg font-extrabold text-white">
              Turn {currentTurnNumber} <span className="text-slate-500 font-normal">/ {totalQ}</span>
            </span>
          </div>
        </div>

        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {error && (
          <div className="p-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-sm rounded-xl flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-xs font-bold text-rose-400 hover:text-rose-200">
              ✕
            </button>
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Interviewer Question #{currentTurnNumber}
            </span>
            <span className="text-xs text-slate-500 font-medium">Project Architecture & Implementation</span>
          </div>
          <p className="text-lg text-slate-100 font-medium leading-relaxed">
            {currentQuestion}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase tracking-wider text-slate-400 font-bold">
              Your Technical Response
            </label>
            <span className="text-xs text-slate-500">
              Be technically specific about your architecture, decisions, and failure recovery.
            </span>
          </div>

          <textarea
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            disabled={submitting || isRecording}
            rows={6}
            placeholder="Explain your architectural decisions, data flow, concurrency controls, security mechanisms, or personal contribution..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl p-4 text-slate-200 text-sm leading-relaxed outline-none transition resize-y"
          />

          <div className="border-t border-slate-800/80 pt-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startVoiceRecording}
                  disabled={submitting}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 transition"
                >
                  <svg className="w-4 h-4 text-rose-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                  </svg>
                  Record Voice
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-950/60 border border-rose-800 rounded-xl">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span className="text-xs font-mono text-rose-300 font-semibold">
                      {formatSeconds(recordingTime)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition"
                  >
                    Stop
                  </button>
                  <button
                    type="button"
                    onClick={resetRecording}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {audioBlob && !isRecording && (
                <div className="flex items-center gap-2">
                  <audio src={audioUrl} controls className="h-8 max-w-[200px]" />
                  <button
                    type="button"
                    onClick={handleSubmitAudioTurn}
                    disabled={submitting}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition"
                  >
                    {submitting ? 'Transcribing...' : 'Submit Audio'}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <button
                type="button"
                onClick={handleSubmitTextTurn}
                disabled={submitting || isRecording || !answerText.trim()}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-indigo-600/20"
              >
                {submitting ? 'Evaluating...' : 'Submit Answer →'}
              </button>
            </div>
          </div>
        </div>

        {turnHistory.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Previous Turn Answers
            </h3>
            <div className="space-y-4">
              {turnHistory.map((t, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-semibold text-indigo-400">Turn #{t.turnNumber}</div>
                  <p className="text-sm font-medium text-slate-300">{t.question}</p>
                  <div className="text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                    <span className="font-semibold text-slate-300">Your Answer: </span>
                    {t.answer}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'SETUP') {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 space-y-6">
        <button
          onClick={() => setStage('PROJECT_SELECTION')}
          className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
        >
          ← Choose Different Project
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-950 text-indigo-400 border border-indigo-700/50">
                Setup Project Defense
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">{selectedProject.name}</h2>
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
              {selectedProject.description || 'No description provided in resume.'}
            </p>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Identified Technologies
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedProject.technologies && selectedProject.technologies.length > 0 ? (
                selectedProject.technologies.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700"
                  >
                    {tech}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">None extracted</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Defense Rigor (Difficulty)
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="EASY">EASY (Foundations & Stack)</option>
                <option value="MEDIUM">MEDIUM (Design & Trade-offs)</option>
                <option value="HARD">HARD (Concurrency, Scale & Failure)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Questions Count ({questionCount})
              </label>
              <input
                type="range"
                min="3"
                max="15"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                className="w-full mt-3 accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>3 questions</span>
                <span>15 questions</span>
              </div>
            </div>
          </div>

          {usageInfo && usageInfo.mode !== 'PERSONAL_KEY' && !usageInfo.unlimited && usageInfo.remaining === 0 && (
            <div className="p-3.5 bg-amber-950/50 border border-amber-800 text-amber-300 text-xs rounded-xl">
              Daily mock interview limit reached (2 of 2 used). Your next allowance becomes available at{' '}
              <span className="font-semibold">{usageInfo.nextAvailableAt ? new Date(usageInfo.nextAvailableAt).toLocaleTimeString() : 'later'}</span>.
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs rounded-xl">
              {error}
            </div>
          )}

          <div className="pt-3 flex gap-3">
            <button
              onClick={handleStartDefense}
              disabled={starting || (usageInfo && usageInfo.mode !== 'PERSONAL_KEY' && !usageInfo.unlimited && usageInfo.remaining === 0)}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-indigo-600/20"
            >
              {starting
                ? 'Initializing Project Defense Engine...'
                : usageInfo && usageInfo.mode !== 'PERSONAL_KEY' && !usageInfo.unlimited && usageInfo.remaining === 0
                ? 'Limit Reached (2/2 Used)'
                : 'Start Project Defense →'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 gap-4">
        <div>
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="text-xs text-indigo-400 hover:text-indigo-300 mb-2 flex items-center gap-1 font-medium"
            >
              ← Back to Dashboard
            </button>
          )}
          <h1 className="text-2xl font-extrabold text-white">Project Defense Engine</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Select an extracted resume project to begin a rigorous, project-grounded technical interview.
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
              fetchProjects();
              fetchUsage();
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-sm rounded-xl">
          {error}
        </div>
      )}

      {projectsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-40 bg-slate-900 border border-slate-800 rounded-xl" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 bg-slate-800 text-slate-400 rounded-full flex items-center justify-center mx-auto text-xl">
            📂
          </div>
          <h3 className="text-lg font-bold text-white">No Extracted Projects Found</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Your uploaded resume does not have any extracted projects. Please upload or update your resume with project details to defend them.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <div
              key={proj.projectId}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 flex flex-col justify-between transition shadow-sm hover:shadow-indigo-950/20 group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition">
                    {proj.name}
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-400 rounded font-mono">
                    Resume #{proj.resumeId}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {proj.description || 'No detailed description available.'}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {proj.technologies && proj.technologies.slice(0, 5).map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-950 text-indigo-300 border border-slate-800"
                    >
                      {tech}
                    </span>
                  ))}
                  {proj.technologies && proj.technologies.length > 5 && (
                    <span className="px-2 py-0.5 rounded text-[11px] text-slate-500">
                      +{proj.technologies.length - 5} more
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-800/80 mt-4 flex justify-end">
                <button
                  onClick={() => handleSelectProject(proj)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition shadow-md shadow-indigo-600/20"
                >
                  Select & Defend →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
