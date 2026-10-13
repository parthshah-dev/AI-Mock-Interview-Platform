import React, { useState, useEffect, useCallback } from 'react';

export default function AiProviderSettings({ token, apiClient, onConfigChanged }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showReplaceForm, setShowReplaceForm] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = apiClient
        ? await apiClient.get('/api/settings/ai-provider')
        : await fetch('/api/settings/ai-provider', { headers }).then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          });
      const data = res.data?.data || res.data || res;
      setConfig(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load AI settings');
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleSaveKey = async (e) => {
    e.preventDefault();
    if (!apiKeyInput.trim() || saving) {
      return;
    }

    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const headers = token
        ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
        : { 'Content-Type': 'application/json' };
      const body = { apiKey: apiKeyInput.trim() };

      const res = apiClient
        ? await apiClient.put('/api/settings/ai-provider/gemini', body)
        : await fetch('/api/settings/ai-provider/gemini', {
            method: 'PUT',
            headers,
            body: JSON.stringify(body),
          }).then(async r => {
            const json = await r.json();
            if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);
            return json;
          });

      const updated = res.data?.data || res.data || res;
      setConfig(updated);
      setApiKeyInput('');
      setShowReplaceForm(false);
      setMessage('Personal Google Gemini key validated and activated successfully. Platform mock-start limit is now bypassed.');
      if (onConfigChanged) onConfigChanged(updated);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to validate Gemini API key');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteKey = async () => {
    if (!window.confirm('Are you sure you want to remove your personal Gemini API key? You will revert to the platform default key and the standard 2 mock interviews per 24 hours limit will apply.')) {
      return;
    }

    setDeleting(true);
    setMessage(null);
    setError(null);

    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = apiClient
        ? await apiClient.delete('/api/settings/ai-provider/gemini')
        : await fetch('/api/settings/ai-provider/gemini', {
            method: 'DELETE',
            headers,
          }).then(async r => {
            const json = await r.json();
            if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);
            return json;
          });

      const updated = res.data?.data || res.data || res;
      setConfig(updated);
      setShowReplaceForm(false);
      setMessage('Personal key removed. Reverted to platform default key mode.');
      if (onConfigChanged) onConfigChanged(updated);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete key');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-3xl mx-auto p-6 bg-slate-900 border border-slate-800 rounded-2xl animate-pulse space-y-4">
        <div className="h-6 bg-slate-800 rounded w-1/3"></div>
        <div className="h-24 bg-slate-800 rounded"></div>
      </div>
    );
  }

  const isPersonalActive = config?.mode === 'PERSONAL_KEY';

  return (
    <div className="w-full max-w-3xl mx-auto p-6 space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-950 text-indigo-400 border border-indigo-700/50">
                BYOK Configuration
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">AI Provider Settings</h2>
            <p className="text-slate-400 text-sm mt-1">
              Configure your personal Google Gemini API key to unlock unlimited mock interviews.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Provider:</span>
            <span className="px-2.5 py-1 bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold">
              Google Gemini
            </span>
          </div>
        </div>

        {message && (
          <div className="p-4 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-center justify-between">
            <span>{message}</span>
            <button onClick={() => setMessage(null)} className="text-emerald-400 hover:text-white font-bold ml-2">✕</button>
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-rose-400 hover:text-white font-bold ml-2">✕</button>
          </div>
        )}

        <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-1">
                Active Operational Mode
              </span>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isPersonalActive ? 'bg-emerald-400' : 'bg-blue-400'}`}></span>
                <span className="text-base font-bold text-white">
                  {isPersonalActive ? 'Personal Key Mode' : 'Default Platform Key Mode'}
                </span>
              </div>
            </div>

            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isPersonalActive
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}>
              {isPersonalActive ? 'Unlimited Quota' : '2 Mocks / 24h Quota'}
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {isPersonalActive
              ? 'Your personal Gemini API key is currently active. Platform mock interview start limits do not apply to your account. Your Gemini requests are billed directly by Google.'
              : 'You are currently using the platform-provided default Gemini key with standard limits (max 2 started interviews per rolling 24 hours). Add your personal Gemini key below to remove this limit.'}
          </p>

          {isPersonalActive && (
            <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="text-slate-500">Stored Key:</span>
                <span className="font-mono bg-slate-900 px-2 py-0.5 rounded text-emerald-400 border border-emerald-900/60">
                  {config?.maskedApiKey || 'Configured'}
                </span>
                <span className="text-[11px] text-slate-500">(Encrypted with AES-GCM at rest)</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowReplaceForm(!showReplaceForm)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition"
                >
                  {showReplaceForm ? 'Cancel' : 'Replace Key'}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteKey}
                  disabled={deleting}
                  className="px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                >
                  {deleting ? 'Removing...' : 'Remove Key'}
                </button>
              </div>
            </div>
          )}
        </div>

        {(!isPersonalActive || showReplaceForm) && (
          <form onSubmit={handleSaveKey} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white mb-1">
                {isPersonalActive ? 'Replace Personal Google Gemini API Key' : 'Configure Personal Google Gemini API Key'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Your key will be tested against Google Gemini with a minimal verification request, then encrypted at rest using AES-GCM before storage.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Gemini API Key
              </label>
              <input
                type="password"
                autoComplete="off"
                placeholder="AIzaSy..."
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                disabled={saving}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition font-mono"
              />
              <span className="text-[11px] text-slate-500 block">
                Get an API key from Google AI Studio (https://aistudio.google.com/app/apikey). Standard Google pricing and billing applies to your personal key.
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              {showReplaceForm && (
                <button
                  type="button"
                  onClick={() => setShowReplaceForm(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving || !apiKeyInput.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition shadow-lg shadow-indigo-600/20"
              >
                {saving ? 'Validating Key with Gemini...' : 'Save & Validate Key'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
