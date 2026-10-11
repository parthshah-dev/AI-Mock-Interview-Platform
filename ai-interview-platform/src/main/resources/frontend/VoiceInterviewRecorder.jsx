import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function VoiceInterviewRecorder({
  sessionId,
  currentTurn,
  onAnswerSubmitted,
  apiClient,
  disabled = false
}) {
  const [recordingState, setRecordingState] = useState('IDLE');
  const [duration, setDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [lastTranscript, setLastTranscript] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const audioBlobRef = useRef(null);

  const getSupportedMimeType = useCallback(() => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/wav'
    ];
    for (const type of types) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return '';
  }, []);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimer();
      stopTracks();
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [clearTimer, stopTracks, audioUrl]);

  const startRecording = async () => {
    setErrorMessage(null);
    setLastTranscript(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];
      audioBlobRef.current = null;

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }

      const mimeType = getSupportedMimeType();
      const options = mimeType ? { mimeType } : {};
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = getSupportedMimeType() || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mime });
        audioBlobRef.current = blob;
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setRecordingState('RECORDED');
        stopTracks();
      };

      recorder.start(250);
      setDuration(0);
      setRecordingState('RECORDING');

      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setRecordingState('ERROR');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage('Microphone permission denied. Please allow microphone access in your browser.');
      } else {
        setErrorMessage('Failed to access microphone: ' + err.message);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      clearTimer();
    }
  };

  const resetRecording = () => {
    clearTimer();
    stopTracks();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    audioChunksRef.current = [];
    audioBlobRef.current = null;
    setDuration(0);
    setRecordingState('IDLE');
    setErrorMessage(null);
  };

  const submitAudioAnswer = async () => {
    if (!audioBlobRef.current) {
      setErrorMessage('No recorded audio available to submit.');
      return;
    }

    setRecordingState('UPLOADING');
    setErrorMessage(null);

    const formData = new FormData();
    const extension = (getSupportedMimeType().includes('mp4') ? 'mp4' : 'webm');
    formData.append('audio', audioBlobRef.current, `answer-turn-${currentTurn}.${extension}`);
    if (currentTurn) {
      formData.append('turnNumber', currentTurn);
    }

    try {
      setRecordingState('TRANSCRIBING');
      const client = apiClient || window.axios;
      const response = await client.post(`/api/interviews/${sessionId}/audio-answer`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const data = response.data?.data || response.data;
      setLastTranscript(data.transcript);
      setRecordingState('COMPLETED');

      if (onAnswerSubmitted) {
        onAnswerSubmitted(data);
      }

      resetRecording();
    } catch (err) {
      setRecordingState('ERROR');
      const backendMessage = err.response?.data?.message || err.message || 'Failed to submit voice answer.';
      setErrorMessage(backendMessage);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const isProcessing = ['UPLOADING', 'TRANSCRIBING', 'PROCESSING_ANSWER'].includes(recordingState);

  return (
    <div className="w-full max-w-xl mx-auto p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl text-slate-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
          </svg>
          Voice Answer Recording
        </h3>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
            recordingState === 'RECORDING'
              ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse'
              : recordingState === 'RECORDED'
              ? 'bg-blue-950 text-blue-400 border border-blue-800'
              : isProcessing
              ? 'bg-amber-950 text-amber-400 border border-amber-800'
              : recordingState === 'ERROR'
              ? 'bg-red-950 text-red-400 border border-red-800'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          {recordingState}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-800 rounded-xl bg-slate-950/50 mb-6">
        {recordingState === 'RECORDING' && (
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
            <span className="text-xs font-medium text-red-400 uppercase tracking-wider">Recording in progress</span>
          </div>
        )}

        <div className="text-4xl font-mono font-bold text-slate-100 my-2">
          {formatTime(duration)}
        </div>

        {audioUrl && recordingState !== 'RECORDING' && (
          <audio controls src={audioUrl} className="w-full mt-4 rounded-lg outline-none" />
        )}
      </div>

      {errorMessage && (
        <div className="mb-4 p-3 bg-red-950/40 border border-red-800/80 rounded-lg text-sm text-red-300 flex items-start gap-2">
          <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{errorMessage}</span>
        </div>
      )}

      {lastTranscript && (
        <div className="mb-4 p-3.5 bg-slate-800/60 border border-slate-700 rounded-lg">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Transcribed Answer
          </span>
          <p className="text-sm text-slate-200 italic">"{lastTranscript}"</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {recordingState !== 'RECORDING' && (
          <button
            onClick={startRecording}
            disabled={disabled || isProcessing}
            className="flex-1 min-w-[140px] py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg font-medium text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-900/20"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            </svg>
            Start Recording
          </button>
        )}

        {recordingState === 'RECORDING' && (
          <button
            onClick={stopRecording}
            className="flex-1 min-w-[140px] py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-red-900/20"
          >
            <span className="w-3 h-3 bg-white rounded-xs" />
            Stop Recording
          </button>
        )}

        {audioUrl && (
          <>
            <button
              onClick={resetRecording}
              disabled={isProcessing}
              className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 rounded-lg font-medium text-sm transition cursor-pointer"
            >
              Re-record
            </button>

            <button
              onClick={submitAudioAnswer}
              disabled={isProcessing || !audioBlobRef.current}
              className="flex-1 min-w-[140px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg font-medium text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-900/20"
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  Submit Voice Answer
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
