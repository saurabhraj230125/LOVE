import React, { useRef, useState } from 'react';
import {
  X,
  KeyRound,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  ShieldBan,
  RotateCcw,
  Loader2,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { DiscoveredGeminiModel, UserState } from '../types';
import { DELETED_SYLLABUS_BLACKLIST } from '../data/syllabus';
import { exportUserStateJson, parseImportedStateJson } from '../lib/storage';
import {
  DEFAULT_GEMINI_MODEL,
  FALLBACK_MODEL_ORDER,
  fetchAvailableGeminiModels,
  pickBestGeminiModel,
  stripModelsPrefix,
  testGeminiConnection,
} from '../lib/gemini';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  userState: UserState;
  onUpdateState: (updater: (prev: UserState) => UserState) => void;
  onResetState: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  userState,
  onUpdateState,
  onResetState,
}) => {
  const [apiKeyDraft, setApiKeyDraft] = useState(userState.geminiApiKey);
  const [modelDraft, setModelDraft] = useState(
    userState.geminiModel || DEFAULT_GEMINI_MODEL
  );
  const [modelsList, setModelsList] = useState<DiscoveredGeminiModel[]>(() => {
    const existing = userState.availableGeminiModels ?? [];
    if (existing.length > 0) return existing;
    return FALLBACK_MODEL_ORDER.map((id) => ({
      id,
      name: `models/${id}`,
      displayName: id === 'gemini-helium' ? 'Gemini Helium (Primary)' : id,
    }));
  });
  const [fetchingModels, setFetchingModels] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [showBlacklist, setShowBlacklist] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const choosePreferredOrBest = (
    models: DiscoveredGeminiModel[],
    currentId: string
  ): string => {
    const cleanCurrent = stripModelsPrefix(currentId);
    if (
      cleanCurrent &&
      cleanCurrent !== 'gemini-3.8-flash' &&
      models.some((m) => m.id === cleanCurrent)
    ) {
      return cleanCurrent;
    }
    return pickBestGeminiModel(models)?.id ?? DEFAULT_GEMINI_MODEL;
  };

  const handleSaveApi = async () => {
    const trimmedKey = apiKeyDraft.trim();
    if (!trimmedKey) {
      setModelsList([]);
      setModelDraft('');
      onUpdateState((prev) => ({
        ...prev,
        geminiApiKey: '',
        geminiModel: '',
        availableGeminiModels: [],
      }));
      setTestResult({
        ok: true,
        msg: 'API key cleared. App runs 100% offline with built-in seed bank.',
      });
      return;
    }

    setFetchingModels(true);
    setTestResult(null);
    try {
      const discovered = await fetchAvailableGeminiModels(trimmedKey);
      const selectedId = choosePreferredOrBest(discovered, modelDraft);
      setModelsList(discovered);
      setModelDraft(selectedId);
      onUpdateState((prev) => ({
        ...prev,
        geminiApiKey: trimmedKey,
        geminiModel: selectedId,
        availableGeminiModels: discovered,
      }));
      setTestResult({
        ok: true,
        msg: `Saved key & loaded ${discovered.length} live generateContent models. Selected: ${selectedId}`,
      });
    } catch (e) {
      // Save the key even if discovery fails so the user can edit/retry
      onUpdateState((prev) => ({
        ...prev,
        geminiApiKey: trimmedKey,
      }));
      setTestResult({
        ok: false,
        msg: `Key saved, but failed to load live models: ${e instanceof Error ? e.message : 'Unknown error'}`,
      });
    } finally {
      setFetchingModels(false);
    }
  };

  const handleRefreshModels = async () => {
    const trimmedKey = apiKeyDraft.trim();
    if (!trimmedKey) {
      setTestResult({ ok: false, msg: 'Enter an API key first to fetch live models.' });
      return;
    }
    setFetchingModels(true);
    setTestResult(null);
    try {
      const discovered = await fetchAvailableGeminiModels(trimmedKey);
      const selectedId = choosePreferredOrBest(discovered, modelDraft);
      setModelsList(discovered);
      setModelDraft(selectedId);
      onUpdateState((prev) => ({
        ...prev,
        geminiApiKey: trimmedKey,
        geminiModel: selectedId,
        availableGeminiModels: discovered,
      }));
      setTestResult({
        ok: true,
        msg: `Refreshed ${discovered.length} live models from your API key.`,
      });
    } catch (e) {
      setTestResult({
        ok: false,
        msg: e instanceof Error ? e.message : 'Failed to refresh models.',
      });
    } finally {
      setFetchingModels(false);
    }
  };

  const handleTestApi = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testGeminiConnection(apiKeyDraft, modelDraft);
    setTesting(false);
    if (res.models && res.models.length > 0) {
      setModelsList(res.models);
    }
    if (res.ok) {
      const activeModel =
        res.usedModel?.id ??
        (res.models ? choosePreferredOrBest(res.models, modelDraft) : modelDraft);
      setModelDraft(activeModel);
      onUpdateState((prev) => ({
        ...prev,
        geminiApiKey: apiKeyDraft.trim(),
        geminiModel: activeModel,
        availableGeminiModels: res.models ?? prev.availableGeminiModels ?? [],
      }));
    }
    setTestResult({ ok: res.ok, msg: res.message });
  };

  const handleExport = () => {
    const json = exportUserStateJson(userState);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jee-recallforge-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus('Backup JSON downloaded cleanly!');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedStateJson(String(reader.result ?? ''));
      if (!parsed) {
        setBackupStatus('Invalid backup JSON file. Nothing was changed.');
        return;
      }
      onUpdateState(() => parsed);
      setApiKeyDraft(parsed.geminiApiKey);
      setModelDraft(parsed.geminiModel || '');
      setModelsList(parsed.availableGeminiModels ?? []);
      setBackupStatus('Backup restored! XP, streaks, vault & custom questions loaded.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0F1626] shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0F1626]/95 px-5 py-4 backdrop-blur-sm">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              Settings, Gemini AI & Backup
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Zero login required — everything persists inside your browser.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Gemini API Section */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <KeyRound className="h-4 w-4 text-cyan-400" />
              Google Gemini API Key (Optional — Infinite L3/L4 Engine)
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Primary default: <code className="font-mono text-cyan-300">gemini-helium</code> with strict fallback chain{' '}
              <code className="font-mono text-slate-300">gemini-helium → gemini-3.5-flash-lite → gemini-4-hydrogen → gemini-3.6-flash</code>{' '}
              (1.5s retry delay on 503/429/404). Uses strict JSON <code className="font-mono text-slate-300">responseSchema</code> +{' '}
              <code className="font-mono text-slate-300">thinkingLevel: "medium"</code> and fast 2×5 batches.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  API Key
                </label>
                <input
                  type="password"
                  value={apiKeyDraft}
                  onChange={(e) => setApiKeyDraft(e.target.value)}
                  placeholder="AIzaSy..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Live Model ({modelsList.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleRefreshModels}
                    disabled={fetchingModels || testing || !apiKeyDraft.trim()}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-400 hover:text-cyan-300 disabled:opacity-40 cursor-pointer"
                    title="Re-fetch live models from Google AI"
                  >
                    <RefreshCw className={`h-3 w-3 ${fetchingModels ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>
                <select
                  value={modelDraft}
                  disabled={modelsList.length === 0}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setModelDraft(nextId);
                    onUpdateState((prev) => ({ ...prev, geminiModel: nextId }));
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 disabled:opacity-60 focus:border-cyan-500 focus:outline-none"
                >
                  {modelsList.length === 0 ? (
                    <option value="">Save or Test key to discover live models</option>
                  ) : (
                    modelsList.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName} — ({m.id})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={handleSaveApi}
                disabled={fetchingModels || testing}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {fetchingModels && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Key & Fetch Models
              </button>
              <button
                onClick={handleTestApi}
                disabled={testing || fetchingModels || !apiKeyDraft.trim()}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
              >
                {testing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Test Connection
              </button>
              <span className="text-[11px] text-slate-500">
                Custom AI questions stored: <strong className="text-slate-300">{userState.customQuestions.length}</strong>
              </span>
            </div>

            {testResult && (
              <div
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                  testResult.ok
                    ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-300'
                    : 'border-rose-500/30 bg-rose-950/30 text-rose-300'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{testResult.msg}</span>
              </div>
            )}
          </section>

          {/* JSON Export/Import Backup */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
            <div className="text-sm font-semibold text-slate-100">
              Progress Backup (Export / Import JSON)
            </div>
            <p className="text-xs text-slate-400">
              Back up your XP, streaks, chapter mastery, Mistake Ledger, and Spaced-Repetition Revive Queue anytime.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/30 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-950/60 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON Backup
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Import JSON Backup
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                onClick={() => {
                  if (confirm('Reset ALL XP, streaks, mastery stats, and Revive Vault?')) {
                    onResetState();
                    setBackupStatus('All progress reset to fresh start.');
                  }
                }}
                className="ml-auto flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950/40 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Data
              </button>
            </div>
            {backupStatus && (
              <div className="text-xs text-emerald-300 font-medium">{backupStatus}</div>
            )}
          </section>

          {/* Deleted Syllabus Blacklist Guardrail */}
          <section className="rounded-xl border border-rose-500/25 bg-rose-950/10 p-4">
            <button
              onClick={() => setShowBlacklist((v) => !v)}
              className="flex w-full items-center justify-between text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-rose-200">
                <ShieldBan className="h-4 w-4 text-rose-400" />
                JEE Main 2027 Deleted-Syllabus Hard Blacklist (Active)
              </span>
              <span className="text-xs text-rose-300/80 font-semibold">
                {showBlacklist ? 'Hide' : 'View List'}
              </span>
            </button>
            {showBlacklist && (
              <div className="mt-3 grid gap-3 sm:grid-cols-3 text-[11px] leading-relaxed">
                {(['Physics', 'Chemistry', 'Mathematics'] as const).map((subj) => (
                  <div
                    key={subj}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-3"
                  >
                    <div className="font-bold text-rose-300 mb-1.5">{subj}</div>
                    <ul className="space-y-1 text-slate-400 list-disc pl-3.5">
                      {DELETED_SYLLABUS_BLACKLIST[subj].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
