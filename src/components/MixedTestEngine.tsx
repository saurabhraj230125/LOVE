import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Zap,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Tag,
  Timer,
  Bookmark,
  Check,
} from 'lucide-react';
import {
  AttemptRecord,
  DiscoveredGeminiModel,
  PrintDocumentData,
  Question,
  RootCauseTag,
  Subject,
  TestSessionResult,
} from '../types';
import { MathText } from './MathText';
import { ExportMenu } from './ExportMenu';
import {
  copyTextToClipboard,
  downloadTextFile,
  sanitizeFilename,
} from '../lib/exporters';
import { buildAutoTestTitle, formatTime } from '../lib/storage';
import { buildMixedSprint } from '../data/questionsIndex';
import {
  DEFAULT_GEMINI_MODEL,
  GeminiGenerationError,
  generateJeeQuestions,
  ModelAttemptFailure,
} from '../lib/gemini';

interface MixedTestEngineProps {
  allQuestions: Question[];
  geminiApiKey: string;
  geminiModel: string;
  liveAiMode?: boolean;
  onToggleLiveAiMode?: (enabled: boolean) => void;
  availableGeminiModels?: DiscoveredGeminiModel[];
  onSyncGeminiModels?: (activeModelId: string, models: DiscoveredGeminiModel[]) => void;
  onSaveCustomQuestions: (qs: Question[]) => void;
  onCompleteSession: (result: TestSessionResult) => void;
  onTagRootCause: (question: Question, tag: RootCauseTag, testId?: string) => void;
  onSavePersonalNote?: (testId: string, question: Question, note: string) => void;
  onRenameSavedTest?: (testId: string, newTitle: string) => void;
  onBookmarkQuestion?: (question: Question, testId: string, testTitle: string) => void;
  onTriggerPrint?: (doc: PrintDocumentData) => void;
  onDownloadBackupJson?: () => void;
  onOpenSettings: () => void;
  // Optional immediate launch props (used by Chapter Sniper & Revive Vault)
  initialQuestions?: Question[] | null;
  initialLabel?: string;
  initialMode?: 'mixed-sprint' | 'chapter-sniper' | 'revive-vault' | 'mistake-retest';
  initialActiveModel?: string;
  initialBatchLoading?: boolean;
  initialBatchError?: string | null;
  onRetryBackgroundBatch?: () => void;
  onExit?: () => void;
}

const ROOT_CAUSE_TAGS: RootCauseTag[] = [
  'Forgot Formula',
  'Concept Trap',
  'Silly Calc / Sign',
  'Misread Question',
];

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export const MixedTestEngine: React.FC<MixedTestEngineProps> = ({
  allQuestions,
  geminiApiKey,
  geminiModel,
  liveAiMode = true,
  onToggleLiveAiMode,
  availableGeminiModels,
  onSyncGeminiModels,
  onSaveCustomQuestions,
  onCompleteSession,
  onTagRootCause,
  onSavePersonalNote,
  onRenameSavedTest,
  onBookmarkQuestion,
  onTriggerPrint,
  onDownloadBackupJson,
  onOpenSettings,
  initialQuestions = null,
  initialLabel,
  initialMode = 'mixed-sprint',
  initialActiveModel,
  initialBatchLoading = false,
  initialBatchError = null,
  onRetryBackgroundBatch,
  onExit,
}) => {
  const [stage, setStage] = useState<'setup' | 'running' | 'autopsy'>(
    initialQuestions && initialQuestions.length > 0 ? 'running' : 'setup'
  );

  // Setup state
  const [subjectFilter, setSubjectFilter] = useState<Subject | 'Mixed'>('Mixed');
  const [highWeightageOnly, setHighWeightageOnly] = useState(true);
  const [allowRecallLadder, setAllowRecallLadder] = useState(true);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiAttempts, setAiAttempts] = useState<ModelAttemptFailure[]>([]);

  // Running state
  const [questions, setQuestions] = useState<Question[]>(initialQuestions ?? []);
  const [sessionLabel, setSessionLabel] = useState<string>(
    initialLabel ?? 'Interleaved Mixed 10 Sprint'
  );
  const [sessionMode, setSessionMode] = useState<
    'mixed-sprint' | 'chapter-sniper' | 'revive-vault' | 'mistake-retest'
  >(initialMode);
  const [activeModelBadge, setActiveModelBadge] = useState<string | null>(
    initialActiveModel ?? initialQuestions?.[0]?.modelUsed ?? null
  );
  const [batch2Loading, setBatch2Loading] = useState(initialBatchLoading);
  const [batch2Error, setBatch2Error] = useState<string | null>(initialBatchError);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, number | null>>({});
  const [hintsUsed, setHintsUsed] = useState<Record<string, 0 | 1 | 2>>({});
  const [timeByQ, setTimeByQ] = useState<Record<string, number>>({});
  const [totalElapsed, setTotalElapsed] = useState(0);

  // Autopsy state
  const [finalResult, setFinalResult] = useState<TestSessionResult | null>(null);
  const [taggedMap, setTaggedMap] = useState<Record<string, RootCauseTag>>({});
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});
  const [bookmarkedMap, setBookmarkedMap] = useState<Record<string, boolean>>({});
  const [saveAsTitle, setSaveAsTitle] = useState('');
  const [savedAsConfirmed, setSavedAsConfirmed] = useState(false);

  // Guard against appending batch 2 into a cancelled/replaced test session
  const sessionTokenRef = useRef(0);
  // Keep refs fresh for timer tick
  const currentQIdRef = useRef<string | undefined>(undefined);
  currentQIdRef.current = questions[currentIndex]?.id;

  // Sync external question list additions (e.g. Chapter Sniper Batch 2 arriving)
  const initialIdsSignature = useMemo(
    () => (initialQuestions ? initialQuestions.map((q) => q.id).join(',') : ''),
    [initialQuestions]
  );

  useEffect(() => {
    if (!initialQuestions || initialQuestions.length === 0) return;
    setBatch2Loading(initialBatchLoading);
    setBatch2Error(initialBatchError);
    if (initialActiveModel) setActiveModelBadge(initialActiveModel);

    // If running same session and more questions arrived, append cleanly without resetting progress
    setQuestions((prev) => {
      if (
        prev.length > 0 &&
        initialQuestions.length > prev.length &&
        prev[0]?.id === initialQuestions[0]?.id
      ) {
        return initialQuestions;
      }
      if (prev.length === 0 || prev[0]?.id !== initialQuestions[0]?.id) {
        setSessionLabel(initialLabel ?? 'Focused Test');
        setSessionMode(initialMode);
        setCurrentIndex(0);
        setSelections({});
        setHintsUsed({});
        setTimeByQ({});
        setTotalElapsed(0);
        setFinalResult(null);
        setTaggedMap({});
        setStage('running');
        return initialQuestions;
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialIdsSignature, initialBatchLoading, initialBatchError, initialActiveModel]);

  // Active CBT timer
  useEffect(() => {
    if (stage !== 'running') return;
    const interval = setInterval(() => {
      setTotalElapsed((t) => t + 1);
      const qid = currentQIdRef.current;
      if (qid) {
        setTimeByQ((prev) => ({ ...prev, [qid]: (prev[qid] ?? 0) + 1 }));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [stage]);

  // Keyboard shortcuts during running mode
  useEffect(() => {
    if (stage !== 'running') return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const q = questions[currentIndex];
      if (!q) return;

      const key = e.key.toUpperCase();
      if (['1', 'A'].includes(key)) {
        setSelections((prev) => ({ ...prev, [q.id]: 0 }));
      } else if (['2', 'B'].includes(key)) {
        setSelections((prev) => ({ ...prev, [q.id]: 1 }));
      } else if (['3', 'C'].includes(key)) {
        setSelections((prev) => ({ ...prev, [q.id]: 2 }));
      } else if (['4', 'D'].includes(key)) {
        setSelections((prev) => ({ ...prev, [q.id]: 3 }));
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [stage, questions, currentIndex]);

  const startWithQuestions = (
    qs: Question[],
    label: string,
    mode: 'mixed-sprint' | 'chapter-sniper' | 'revive-vault'
  ) => {
    setQuestions(qs);
    setSessionLabel(label);
    setSessionMode(mode);
    setCurrentIndex(0);
    setSelections({});
    setHintsUsed({});
    setTimeByQ({});
    setTotalElapsed(0);
    setFinalResult(null);
    setTaggedMap({});
    setStage('running');
  };

  const handleLaunchOffline = () => {
    const picked = buildMixedSprint(allQuestions, subjectFilter, highWeightageOnly, 10);
    const label =
      subjectFilter === 'Mixed'
        ? `Mixed 10 (${highWeightageOnly ? 'High-ROI' : '75/25 Weighted'})`
        : `${subjectFilter} Sprint (${picked.length} Qs)`;
    startWithQuestions(picked, label, 'mixed-sprint');
  };

  const fetchSecondBatchInBackground = async (
    token: number,
    batch1: Question[],
    targetSubject: Subject | 'Mixed'
  ) => {
    setBatch2Loading(true);
    setBatch2Error(null);
    try {
      const { questions: batch2, usedModelId, discoveredModels } =
        await generateJeeQuestions({
          apiKey: geminiApiKey,
          model: geminiModel,
          availableModels: availableGeminiModels,
          subject: targetSubject,
          count: 5,
          highWeightageOnly,
          avoidTopics: batch1.map((q) => q.question),
        });
      if (sessionTokenRef.current !== token) return;
      onSyncGeminiModels?.(usedModelId, discoveredModels);
      onSaveCustomQuestions(batch2);
      setQuestions((prev) => [...prev, ...batch2]);
      setSessionLabel(`Live AI ${targetSubject} Sprint`);
    } catch (e) {
      if (sessionTokenRef.current !== token) return;
      setBatch2Error(
        e instanceof Error ? e.message : 'Failed to load Q6–Q10 batch.'
      );
    } finally {
      if (sessionTokenRef.current === token) {
        setBatch2Loading(false);
      }
    }
  };

  const handleGenerateAiSprint = async () => {
    if (!geminiApiKey) {
      setAiError('No Gemini API key configured. Open API / Backup Settings to add your key.');
      setAiAttempts([]);
      return;
    }
    const token = ++sessionTokenRef.current;
    setGeneratingAi(true);
    setAiError(null);
    setAiAttempts([]);
    try {
      // Batch 1 (5 questions) — launches immediately so student never waits on a giant 10-Q call
      const { questions: batch1, usedModelId, discoveredModels } =
        await generateJeeQuestions({
          apiKey: geminiApiKey,
          model: geminiModel,
          availableModels: availableGeminiModels,
          subject: subjectFilter,
          count: 5,
          highWeightageOnly,
        });
      if (sessionTokenRef.current !== token) return;
      onSyncGeminiModels?.(usedModelId, discoveredModels);
      onSaveCustomQuestions(batch1);
      setActiveModelBadge(usedModelId);
      setBatch2Error(null);
      startWithQuestions(
        batch1,
        `Live AI ${subjectFilter} Sprint`,
        'mixed-sprint'
      );
      // Kick off Batch 2 (5 more distinct questions) immediately in background
      void fetchSecondBatchInBackground(token, batch1, subjectFilter);
    } catch (e) {
      if (sessionTokenRef.current !== token) return;
      if (e instanceof GeminiGenerationError) {
        setAiError(e.message);
        setAiAttempts(e.attempts);
      } else {
        setAiError(e instanceof Error ? e.message : 'Failed to generate live AI questions.');
        setAiAttempts([]);
      }
    } finally {
      if (sessionTokenRef.current === token) {
        setGeneratingAi(false);
      }
    }
  };

  const handleSubmitTest = () => {
    const attempts: AttemptRecord[] = questions.map((q) => {
      const selected = selections[q.id] ?? null;
      const isCorrect = selected !== null && selected === q.correctIndex;
      return {
        questionId: q.id,
        selectedIndex: selected,
        isCorrect,
        timeSpentSec: timeByQ[q.id] ?? 0,
        hintsUsed: hintsUsed[q.id] ?? 0,
        timestamp: Date.now(),
      };
    });

    const correctCount = attempts.filter((a) => a.isCorrect).length;
    const wrongCount = attempts.filter((a) => a.selectedIndex !== null && !a.isCorrect).length;
    const score = correctCount * 4 - wrongCount;
    const maxScore = questions.length * 4;
    const accuracy =
      correctCount + wrongCount > 0
        ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
        : 0;

    const result: TestSessionResult = {
      id: `sess-${Date.now()}`,
      mode: sessionMode,
      label: sessionLabel,
      subjectFilter,
      modelUsed: activeModelBadge ?? questions.find((q) => q.modelUsed)?.modelUsed,
      questions,
      attempts,
      score,
      maxScore,
      accuracy,
      totalTimeSec: totalElapsed,
      timestamp: Date.now(),
    };

    const autoTitle = buildAutoTestTitle(result);
    result.label = autoTitle;
    setFinalResult(result);
    setSaveAsTitle(autoTitle);
    setSavedAsConfirmed(false);
    setNoteMap({});
    setBookmarkedMap({});
    onCompleteSession(result);
    setStage('autopsy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () => questions.filter((q) => selections[q.id] !== undefined && selections[q.id] !== null).length,
    [questions, selections]
  );

  // ==================== SETUP SCREEN ====================
  if (stage === 'setup') {
    return (
      <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
        <div className="rounded-2xl border border-slate-800 bg-[#101624] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Zap className="h-3 w-3" />
              Mode 1 — Bloom’s L3 & L4 CBT Engine
            </div>
            {/* Live AI Mode Toggle (Default ON) */}
            <button
              onClick={() => onToggleLiveAiMode?.(!liveAiMode)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                liveAiMode
                  ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
              title="Default ON: Always generate fresh questions via Gemini API (never silently fall back to offline bank)"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  liveAiMode ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                }`}
              />
              {liveAiMode
                ? `Live AI: ON (${geminiModel || DEFAULT_GEMINI_MODEL})`
                : 'Live AI: OFF (Offline Bank)'}
            </button>
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Interleaved "Mixed 10" Sprint
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            No pure rote recall. No brutal JEE Adv pages. Ten realistic <strong className="text-slate-200">+4 / −1</strong> compulsory CBT questions designed to expose sign traps, concept swaps, and formula rust.
          </p>

          {/* Subject Filter */}
          <div className="mt-6">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Subject Mix
            </label>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Mixed', 'Physics', 'Chemistry', 'Mathematics'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSubjectFilter(s)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    subjectFilter === s
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200 shadow-sm'
                      : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {s === 'Mixed' ? 'PCM Mixed' : s}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => setHighWeightageOnly((v) => !v)}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                highWeightageOnly
                  ? 'border-amber-500/40 bg-amber-950/20'
                  : 'border-slate-800 bg-slate-900/50'
              }`}
            >
              <div
                className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                  highWeightageOnly
                    ? 'border-amber-400 bg-amber-400 text-slate-950'
                    : 'border-slate-600'
                }`}
              >
                {highWeightageOnly && <CheckCircle2 className="h-3.5 w-3.5" />}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-100">
                  High-Weightage Priority Only
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  On = 100% Priority Pool. Off = 75% Priority / 25% Secondary.
                </div>
              </div>
            </button>

            <button
              onClick={() => setAllowRecallLadder((v) => !v)}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                allowRecallLadder
                  ? 'border-cyan-500/40 bg-cyan-950/20'
                  : 'border-slate-800 bg-slate-900/50'
              }`}
            >
              <div
                className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                  allowRecallLadder
                    ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                    : 'border-slate-600'
                }`}
              >
                {allowRecallLadder && <CheckCircle2 className="h-3.5 w-3.5" />}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-100">
                  Anti-Freeze Recall Ladder
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Allow 2 progressive nudges (−1 XP concept, −2 XP formula).
                </div>
              </div>
            </button>
          </div>

          {aiError && (
            <div className="mt-4 rounded-xl border border-rose-500/45 bg-rose-950/35 p-4 space-y-2.5 text-xs text-rose-100">
              <div className="flex items-start gap-2 font-bold text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Live AI Generation Failed (No silent offline fallback)</span>
              </div>
              <p className="text-rose-200/90 leading-relaxed break-words">{aiError}</p>
              {aiAttempts.length > 0 && (
                <div className="rounded-lg border border-rose-500/25 bg-slate-950/60 p-2.5 space-y-1 font-mono text-[11px]">
                  {aiAttempts.map((a, i) => (
                    <div key={i} className="text-rose-200/90">
                      <span className="text-amber-300">{a.model}</span>{' '}
                      <span className="text-rose-400">[{a.status}]</span>: {a.message}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={handleGenerateAiSprint}
                  disabled={generatingAi}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry AI Generation
                </button>
                <button
                  onClick={onOpenSettings}
                  className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  Check API Key & Model
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            {liveAiMode ? (
              <button
                onClick={handleGenerateAiSprint}
                disabled={generatingAi}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
              >
                {generatingAi ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Batch 1 (Q1–Q5) via {geminiModel || DEFAULT_GEMINI_MODEL}...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate 10 Live AI Questions (Fast 2×5 Batches)
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleLaunchOffline}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all cursor-pointer"
              >
                <Zap className="h-4 w-4 fill-slate-950" />
                Launch Offline Mixed Sprint
              </button>
            )}
          </div>

          <div className="mt-4 text-center text-[11px] text-slate-500">
            Shortcuts during test: <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300 font-mono">A–D</kbd> select option •{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300 font-mono">← / →</kbd> navigate • All questions compulsory (+4/−1/0).
          </div>
        </div>
      </div>
    );
  }

  // ==================== RUNNING CBT SCREEN ====================
  if (stage === 'running' && currentQuestion) {
    const selectedOpt = selections[currentQuestion.id] ?? null;
    const hintLevel = hintsUsed[currentQuestion.id] ?? 0;
    const qTime = timeByQ[currentQuestion.id] ?? 0;
    const isSlow = qTime > 150;

    return (
      <div className="space-y-4 animate-fade-in">
        {/* Top CBT Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#101624] px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => {
                if (confirm('Exit this sprint without saving results?')) {
                  sessionTokenRef.current++;
                  setBatch2Loading(false);
                  if (onExit) onExit();
                  else setStage('setup');
                }
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
              title="Exit Sprint"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="truncate">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-100 truncate">{sessionLabel}</span>
                {activeModelBadge && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-950/45 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    Live AI • {activeModelBadge}
                  </span>
                )}
                {batch2Loading && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                    <Loader2 className="h-2.5 w-2.5 animate-spin" />
                    Loading Q6–Q10…
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                Answered <strong className="text-cyan-300">{answeredCount}/{questions.length}</strong> • +4 / −1 / 0
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold ${
                isSlow
                  ? 'border-rose-500/40 bg-rose-950/35 text-rose-300'
                  : 'border-slate-700 bg-slate-900 text-slate-200'
              }`}
              title="Time on this question (>2:30 auto-flags for Revive Vault)"
            >
              <Timer className="h-3.5 w-3.5" />
              Q: {formatTime(qTime)}
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-950/25 px-2.5 py-1.5 font-mono text-xs font-bold text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(totalElapsed)}
            </div>
            <button
              onClick={handleSubmitTest}
              className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              Submit Test
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-4">
          {/* Question Main Card */}
          <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-[#101624] p-5 sm:p-7 flex flex-col justify-between">
            <div>
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
                  Q{currentIndex + 1} / {questions.length}
                </span>
                <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                  {currentQuestion.subject}
                </span>
                <span className="rounded-md border border-amber-500/30 bg-amber-950/30 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                  Bloom’s L{currentQuestion.bloomLevel}{' '}
                  {currentQuestion.bloomLevel === 4 ? '(Analyze)' : '(Apply)'}
                </span>
                <span className="rounded-md border border-slate-700/70 bg-slate-900/70 px-2 py-0.5 text-[11px] text-slate-300 font-mono">
                  {currentQuestion.source === 'gemini'
                    ? `Live AI • ${currentQuestion.modelUsed ?? activeModelBadge ?? DEFAULT_GEMINI_MODEL}`
                    : currentQuestion.archetype
                      ? `Offline • ${currentQuestion.archetype}`
                      : 'Offline Seed Bank'}
                </span>
              </div>

              {/* Question Body */}
              <div className="text-[15px] sm:text-base leading-relaxed text-slate-100">
                <MathText text={currentQuestion.question} />
              </div>

              {/* Options */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = selectedOpt === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() =>
                        setSelections((prev) => ({
                          ...prev,
                          [currentQuestion.id]: chosen ? null : idx,
                        }))
                      }
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        chosen
                          ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-md shadow-cyan-500/10'
                          : 'border-slate-700/80 bg-slate-900/60 text-slate-200 hover:border-slate-500 hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                          chosen
                            ? 'bg-cyan-400 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {OPTION_LABELS[idx]}
                      </span>
                      <span className="text-sm leading-snug pt-0.5">
                        <MathText text={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Anti-Freeze Recall Ladder */}
              {allowRecallLadder && (
                <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Lightbulb className="h-3.5 w-3.5" />
                      Anti-Freeze Recall Ladder
                    </span>
                    <div className="flex items-center gap-2">
                      {hintLevel < 1 && (
                        <button
                          onClick={() =>
                            setHintsUsed((prev) => ({ ...prev, [currentQuestion.id]: 1 }))
                          }
                          className="rounded-lg border border-amber-500/40 bg-amber-950/35 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-900/50 cursor-pointer"
                        >
                          Nudge 1: Concept (−1 XP)
                        </button>
                      )}
                      {hintLevel === 1 && (
                        <button
                          onClick={() =>
                            setHintsUsed((prev) => ({ ...prev, [currentQuestion.id]: 2 }))
                          }
                          className="rounded-lg border border-cyan-500/40 bg-cyan-950/35 px-2.5 py-1 text-[11px] font-bold text-cyan-300 hover:bg-cyan-900/50 cursor-pointer"
                        >
                          Nudge 2: Formula Skeleton (−2 XP)
                        </button>
                      )}
                    </div>
                  </div>

                  {hintLevel >= 1 && (
                    <div className="rounded-lg border border-amber-500/25 bg-amber-950/20 px-3 py-2 text-xs text-amber-100">
                      <strong className="text-amber-300">Concept Trigger:</strong>{' '}
                      <MathText text={currentQuestion.hint1Concept} />
                    </div>
                  )}
                  {hintLevel >= 2 && (
                    <div className="rounded-lg border border-cyan-500/25 bg-cyan-950/20 px-3 py-2 text-xs text-cyan-100">
                      <strong className="text-cyan-300">Formula Skeleton:</strong>{' '}
                      <MathText text={currentQuestion.hint2Formula} />
                    </div>
                  )}
                  {hintLevel === 0 && (
                    <p className="text-[11px] text-slate-500">
                      Stuck for &gt;40s? Reveal the concept trigger instead of skipping or guessing blindly.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Nav */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Previous
              </button>

              <button
                onClick={() =>
                  setSelections((prev) => ({ ...prev, [currentQuestion.id]: null }))
                }
                className="text-xs font-medium text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                Clear Choice
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitTest}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                >
                  Finish & Autopsy
                </button>
              )}
            </div>
          </div>

          {/* Right Question Palette */}
          <aside className="rounded-2xl border border-slate-800 bg-[#101624] p-4 h-fit">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              CBT Palette
            </div>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = selections[q.id] !== undefined && selections[q.id] !== null;
                const active = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50'
                        : answered
                          ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-300'
                          : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1.5 text-[11px] text-slate-400 border-t border-slate-800 pt-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded bg-emerald-500/60 inline-block" />
                Answered ({answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded bg-slate-700 inline-block" />
                Skipped ({questions.length - answeredCount})
              </div>
            </div>
            {batch2Loading && (
              <div className="mt-3 rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-2.5 py-2 text-[11px] text-cyan-200 flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                Fetching Q6–Q10 in background…
              </div>
            )}
            {batch2Error && (
              <div className="mt-3 rounded-lg border border-rose-500/35 bg-rose-950/30 p-2.5 text-[11px] text-rose-200 space-y-1.5">
                <div className="font-bold text-rose-300">Batch 2 (Q6–Q10) failed:</div>
                <div className="opacity-90 break-words">{batch2Error}</div>
                <button
                  onClick={() => {
                    if (onRetryBackgroundBatch) {
                      onRetryBackgroundBatch();
                    } else {
                      void fetchSecondBatchInBackground(
                        sessionTokenRef.current,
                        questions,
                        subjectFilter
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-400 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry Q6–Q10
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // ==================== POST-TEST AUTOPSY SCREEN ====================
  if (stage === 'autopsy' && finalResult) {
    const correctCount = finalResult.attempts.filter((a) => a.isCorrect).length;
    const wrongCount = finalResult.attempts.filter(
      (a) => a.selectedIndex !== null && !a.isCorrect
    ).length;
    const skippedCount = finalResult.attempts.filter(
      (a) => a.selectedIndex === null
    ).length;

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Score Summary Header */}
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#111B30] to-[#0C1220] p-6 space-y-4">
          {/* Auto-Save Confirmation Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-200">
            <span className="inline-flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              Test Auto-Saved to Archive • {wrongCount} Wrong Question{wrongCount === 1 ? '' : 's'} Sent to Mistake Ledger
            </span>
            {finalResult.modelUsed && (
              <span className="font-mono text-[10px] font-bold text-emerald-300">
                Live AI • {finalResult.modelUsed}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-[240px]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                Post-Test Autopsy Report
              </div>
              {/* Inline Save Test As... Rename */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={saveAsTitle}
                  onChange={(e) => {
                    setSaveAsTitle(e.target.value);
                    setSavedAsConfirmed(false);
                  }}
                  placeholder="Save Test As (e.g., Electrostatics Weak Check)"
                  className="flex-1 min-w-[220px] max-w-md rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none"
                />
                <button
                  onClick={() => {
                    const clean = saveAsTitle.trim();
                    if (!clean) return;
                    onRenameSavedTest?.(finalResult.id, clean);
                    setFinalResult((prev) => (prev ? { ...prev, label: clean } : prev));
                    setSavedAsConfirmed(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savedAsConfirmed ? 'Saved!' : 'Save Test As'}
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Add quick 1-line notes & tags on wrong questions below — they sync straight into your <strong className="text-rose-300">Wrong Questions Ledger</strong>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onTriggerPrint && onDownloadBackupJson && (
                <ExportMenu
                  onPrintFull={() =>
                    onTriggerPrint({
                      title: saveAsTitle || finalResult.label,
                      subtitle: `Score ${finalResult.score}/${finalResult.maxScore} (${finalResult.accuracy}% accuracy)`,
                      mode: 'full',
                      items: finalResult.questions.map((q, i) => {
                        const a = finalResult.attempts[i];
                        return {
                          subject: q.subject,
                          chapter: q.chapter,
                          bloomLevel: q.bloomLevel,
                          questionText: q.question,
                          options: q.options,
                          correctIndex: q.correctIndex,
                          userSelectedIndex: a.selectedIndex,
                          status:
                            a.selectedIndex === null
                              ? 'skipped'
                              : a.isCorrect
                                ? 'correct'
                                : 'wrong',
                          solutionSteps: q.solutionSteps,
                          ntaTrap: q.ntaTrap,
                          shortcut: q.shortcut,
                          mistakeTag: taggedMap[q.id],
                          personalNote: noteMap[q.id],
                        };
                      }),
                    })
                  }
                  onPrintWorksheet={() =>
                    onTriggerPrint({
                      title: `${saveAsTitle || finalResult.label} — Worksheet`,
                      subtitle: `Questions only • Answer Key at bottom`,
                      mode: 'worksheet',
                      items: finalResult.questions.map((q) => ({
                        subject: q.subject,
                        chapter: q.chapter,
                        bloomLevel: q.bloomLevel,
                        questionText: q.question,
                        options: q.options,
                        correctIndex: q.correctIndex,
                        solutionSteps: q.solutionSteps,
                        ntaTrap: q.ntaTrap,
                        shortcut: q.shortcut,
                      })),
                    })
                  }
                  onDownloadMarkdown={() => {
                    const md = [
                      `# ${saveAsTitle || finalResult.label}`,
                      `Score: ${finalResult.score}/${finalResult.maxScore} (${finalResult.accuracy}%)`,
                      '',
                      ...finalResult.questions.map(
                        (q, i) =>
                          `### Q${i + 1}. [${q.subject} — ${q.chapter}]\n${q.question}\n\n${q.options
                            .map((o, oi) => `- **${OPTION_LABELS[oi]}.** ${o}${oi === q.correctIndex ? ' ✅' : ''}`)
                            .join('\n')}\n\n**NTA Trap:** ${q.ntaTrap}\n**Shortcut:** ${q.shortcut}\n`
                      ),
                    ].join('\n');
                    downloadTextFile(
                      `${sanitizeFilename(saveAsTitle || finalResult.label)}.md`,
                      md,
                      'text/markdown;charset=utf-8'
                    );
                  }}
                  onCopyMarkdown={() => {
                    const md = [
                      `# ${saveAsTitle || finalResult.label}`,
                      `Score: ${finalResult.score}/${finalResult.maxScore} (${finalResult.accuracy}%)`,
                      '',
                      ...finalResult.questions.map(
                        (q, i) =>
                          `### Q${i + 1}. [${q.subject} — ${q.chapter}]\n${q.question}\n\n${q.options
                            .map((o, oi) => `- **${OPTION_LABELS[oi]}.** ${o}${oi === q.correctIndex ? ' ✅' : ''}`)
                            .join('\n')}\n\n**NTA Trap:** ${q.ntaTrap}\n`
                      ),
                    ].join('\n');
                    return copyTextToClipboard(md);
                  }}
                  onDownloadBackupJson={onDownloadBackupJson}
                />
              )}
              <button
                onClick={() => {
                  if (onExit) onExit();
                  else setStage('setup');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {onExit ? 'Back' : 'New Sprint'}
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/25 p-3.5 text-center">
              <div className="font-mono text-2xl font-extrabold text-cyan-300">
                {finalResult.score}
                <span className="text-sm text-slate-400 font-semibold">
                  /{finalResult.maxScore}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Score (+4/−1)</div>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3.5 text-center">
              <div className="font-mono text-2xl font-extrabold text-emerald-300">
                {finalResult.accuracy}%
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Accuracy</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-center">
              <div className="font-mono text-2xl font-extrabold text-emerald-400">
                {correctCount}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Correct</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-center">
              <div className="font-mono text-2xl font-extrabold text-rose-400">
                {wrongCount}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Wrong / {skippedCount} Skip</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-center col-span-2 sm:col-span-1">
              <div className="font-mono text-2xl font-extrabold text-amber-300">
                {formatTime(finalResult.totalTimeSec)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Total Time</div>
            </div>
          </div>

          {/* Time-per-Question Heatmap */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
              <span className="font-bold uppercase tracking-wider">Time-per-Question Heatmap</span>
              <span>
                <span className="text-emerald-400">■</span> Fast (&lt;90s){' '}
                <span className="text-amber-400 ml-2">■</span> Normal (90–150s){' '}
                <span className="text-rose-400 ml-2">■</span> Slow (&gt;150s → Vault)
              </span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {finalResult.attempts.map((a, idx) => {
                const bg =
                  a.timeSpentSec > 150
                    ? 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                    : a.timeSpentSec >= 90
                      ? 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                      : 'bg-emerald-950/45 border-emerald-500/35 text-emerald-200';
                return (
                  <a
                    key={a.questionId}
                    href={`#autopsy-q-${idx}`}
                    className={`rounded-lg border p-2 text-center transition-transform hover:-translate-y-0.5 ${bg}`}
                  >
                    <div className="font-mono text-[11px] font-bold">Q{idx + 1}</div>
                    <div className="font-mono text-[10px] opacity-85">
                      {formatTime(a.timeSpentSec)}
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Detailed Question Autopsy List */}
        <section className="space-y-4">
          {finalResult.questions.map((q, idx) => {
            const att = finalResult.attempts[idx];
            const status =
              att.selectedIndex === null
                ? 'skipped'
                : att.isCorrect
                  ? 'correct'
                  : 'wrong';
            const borderColor =
              status === 'correct'
                ? 'border-emerald-500/30'
                : status === 'wrong'
                  ? 'border-rose-500/35'
                  : 'border-slate-700';
            const activeTag = taggedMap[q.id];

            return (
              <article
                id={`autopsy-q-${idx}`}
                key={q.id}
                className={`rounded-2xl border ${borderColor} bg-[#101624] p-5 space-y-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-slate-800 px-2 py-0.5 rounded text-slate-200">
                      Q{idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      {q.subject} • {q.chapter}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      ⏱ {formatTime(att.timeSpentSec)}
                      {att.timeSpentSec > 150 && (
                        <span className="ml-1 text-rose-400 font-bold">(Slow)</span>
                      )}
                    </span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      status === 'correct'
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                        : status === 'wrong'
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {status === 'correct' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {status === 'wrong' && <XCircle className="h-3.5 w-3.5" />}
                    {status === 'skipped' && <MinusCircle className="h-3.5 w-3.5" />}
                    {status === 'correct' ? 'Correct (+4)' : status === 'wrong' ? 'Wrong (−1)' : 'Skipped (0)'}
                  </div>
                </div>

                <div className="text-sm text-slate-100 leading-relaxed">
                  <MathText text={q.question} />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const isAns = oi === q.correctIndex;
                    const isUser = oi === att.selectedIndex;
                    return (
                      <div
                        key={oi}
                        className={`rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${
                          isAns
                            ? 'border-emerald-500/50 bg-emerald-950/35 text-emerald-100'
                            : isUser
                              ? 'border-rose-500/50 bg-rose-950/35 text-rose-100'
                              : 'border-slate-800 bg-slate-900/40 text-slate-400'
                        }`}
                      >
                        <span className="font-mono font-bold">{OPTION_LABELS[oi]}.</span>
                        <span><MathText text={opt} /></span>
                      </div>
                    );
                  })}
                </div>

                {/* Step-by-step KaTeX solution */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Step-by-Step Solution
                  </div>
                  {q.solutionSteps.map((step, si) => (
                    <div key={si} className="text-xs text-slate-200 leading-relaxed flex gap-2">
                      <span className="font-mono text-cyan-400 font-bold shrink-0">{si + 1}.</span>
                      <span><MathText text={step} /></span>
                    </div>
                  ))}
                </div>

                {/* NTA Trap + Shortcut callouts */}
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5 text-xs leading-relaxed text-rose-100">
                    <div className="flex items-center gap-1.5 font-bold text-rose-300 mb-1">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      The NTA Trap
                    </div>
                    <MathText text={q.ntaTrap} />
                  </div>
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3.5 text-xs leading-relaxed text-cyan-100">
                    <div className="flex items-center gap-1.5 font-bold text-cyan-300 mb-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      2-Second Mental Shortcut
                    </div>
                    <MathText text={q.shortcut} />
                  </div>
                </div>

                {/* 1-Click Root-Cause Tag + Personal Note + Bookmark */}
                <div className="border-t border-slate-800 pt-3 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {status !== 'correct' && (
                      <>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                          <Tag className="h-3 w-3" />
                          Root-Cause:
                        </span>
                        {ROOT_CAUSE_TAGS.map((tag) => {
                          const active = activeTag === tag;
                          return (
                            <button
                              key={tag}
                              onClick={() => {
                                setTaggedMap((prev) => ({ ...prev, [q.id]: tag }));
                                onTagRootCause(q, tag, finalResult.id);
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                                active
                                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </>
                    )}
                    <button
                      onClick={() => {
                        setBookmarkedMap((prev) => ({ ...prev, [q.id]: true }));
                        onBookmarkQuestion?.(q, finalResult.id, saveAsTitle || finalResult.label);
                      }}
                      className={`ml-auto inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        bookmarkedMap[q.id]
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-cyan-300'
                      }`}
                      title="Save this tough question to your Wrong Questions Ledger"
                    >
                      <Bookmark className="h-3 w-3" />
                      {bookmarkedMap[q.id] ? 'Bookmarked' : 'Bookmark Tough Q'}
                    </button>
                  </div>

                  {status !== 'correct' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={noteMap[q.id] ?? ''}
                        onChange={(e) =>
                          setNoteMap((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        onBlur={() =>
                          onSavePersonalNote?.(
                            finalResult.id,
                            q,
                            (noteMap[q.id] ?? '').trim()
                          )
                        }
                        placeholder="Quick 1-line note: Why I missed this (e.g., Always convert cm to m first)…"
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                      />
                      {activeTag && (
                        <span className="shrink-0 inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                          <ShieldCheck className="h-3.5 w-3.5" /> Synced
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  return null;
};
