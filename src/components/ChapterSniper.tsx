import React, { useState } from 'react';
import {
  Crosshair,
  Dices,
  Sparkles,
  Loader2,
  ArrowRight,
  Star,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import {
  DiscoveredGeminiModel,
  PrintDocumentData,
  Question,
  Subject,
  TestSessionResult,
  UserState,
  RootCauseTag,
} from '../types';
import { CHAPTER_LIST, HIGH_WEIGHTAGE_CHAPTERS } from '../data/syllabus';
import { getChapterQuestions } from '../data/questionsIndex';
import {
  DEFAULT_GEMINI_MODEL,
  GeminiGenerationError,
  generateJeeQuestions,
  ModelAttemptFailure,
} from '../lib/gemini';
import { MixedTestEngine } from './MixedTestEngine';

interface ChapterSniperProps {
  userState: UserState;
  allQuestions: Question[];
  preselectedChapter?: string | null;
  onClearPreselected: () => void;
  onToggleLiveAiMode?: (enabled: boolean) => void;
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
}

export const ChapterSniper: React.FC<ChapterSniperProps> = ({
  userState,
  allQuestions,
  preselectedChapter,
  onClearPreselected,
  onToggleLiveAiMode,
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
}) => {
  const liveAiMode = userState.liveAiMode !== false;
  const [subjectTab, setSubjectTab] = useState<'All' | Subject>('All');
  const [activeQuestions, setActiveQuestions] = useState<Question[] | null>(() => {
    if (!preselectedChapter || liveAiMode) return null;
    const found = getChapterQuestions(allQuestions, preselectedChapter);
    return found.length > 0 ? found : null;
  });
  const [activeChapterLabel, setActiveChapterLabel] = useState<string>(
    preselectedChapter ?? ''
  );
  const [activeModel, setActiveModel] = useState<string | undefined>(undefined);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [activeTarget, setActiveTarget] = useState<{ name: string; subject: Subject } | null>(null);

  const [generatingChapter, setGeneratingChapter] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorAttempts, setErrorAttempts] = useState<ModelAttemptFailure[]>([]);
  const [lastFailedChapter, setLastFailedChapter] = useState<{ name: string; subject: Subject } | null>(null);
  const tokenRef = React.useRef(0);

  const fetchBatch2 = async (
    token: number,
    chapterName: string,
    subject: Subject,
    batch1: Question[]
  ) => {
    setBatchLoading(true);
    setBatchError(null);
    try {
      const { questions: batch2, usedModelId, discoveredModels } =
        await generateJeeQuestions({
          apiKey: userState.geminiApiKey,
          model: userState.geminiModel,
          availableModels: userState.availableGeminiModels,
          subject,
          chapter: chapterName,
          count: 5,
          avoidTopics: batch1.map((q) => q.question),
        });
      if (tokenRef.current !== token) return;
      onSyncGeminiModels?.(usedModelId, discoveredModels);
      onSaveCustomQuestions(batch2);
      setActiveModel(usedModelId);
      setActiveQuestions((prev) => (prev ? [...prev, ...batch2] : [...batch1, ...batch2]));
    } catch (e) {
      if (tokenRef.current !== token) return;
      setBatchError(e instanceof Error ? e.message : 'Failed to load Q6–Q10 batch.');
    } finally {
      if (tokenRef.current === token) setBatchLoading(false);
    }
  };

  const handleGenerateBest10 = async (chapterName: string, subject: Subject) => {
    if (!userState.geminiApiKey) {
      setErrorMsg('No Gemini API key configured. Open API / Backup Settings to add your key.');
      setErrorAttempts([]);
      setLastFailedChapter({ name: chapterName, subject });
      return;
    }
    const token = ++tokenRef.current;
    setGeneratingChapter(chapterName);
    setErrorMsg(null);
    setErrorAttempts([]);
    setLastFailedChapter(null);
    setBatchError(null);
    try {
      // Fast Batch 1 (5 Qs)
      const { questions: batch1, usedModelId, discoveredModels } =
        await generateJeeQuestions({
          apiKey: userState.geminiApiKey,
          model: userState.geminiModel,
          availableModels: userState.availableGeminiModels,
          subject,
          chapter: chapterName,
          count: 5,
        });
      if (tokenRef.current !== token) return;
      onSyncGeminiModels?.(usedModelId, discoveredModels);
      onSaveCustomQuestions(batch1);
      setActiveModel(usedModelId);
      setActiveTarget({ name: chapterName, subject });
      setActiveChapterLabel(`${chapterName} — Live AI`);
      setActiveQuestions(batch1);
      void fetchBatch2(token, chapterName, subject, batch1);
    } catch (e) {
      if (tokenRef.current !== token) return;
      setLastFailedChapter({ name: chapterName, subject });
      if (e instanceof GeminiGenerationError) {
        setErrorMsg(e.message);
        setErrorAttempts(e.attempts);
      } else {
        setErrorMsg(e instanceof Error ? e.message : 'Generation failed.');
      }
    } finally {
      if (tokenRef.current === token) setGeneratingChapter(null);
    }
  };

  const launchChapter = (chapterName: string, subject: Subject) => {
    if (liveAiMode) {
      void handleGenerateBest10(chapterName, subject);
      return;
    }
    setErrorMsg(null);
    setErrorAttempts([]);
    const localQs = getChapterQuestions(allQuestions, chapterName);
    if (localQs.length === 0) {
      setErrorMsg(`No offline questions for "${chapterName}". Turn Live AI ON to generate fresh Best 10!`);
      return;
    }
    setActiveModel(undefined);
    setActiveChapterLabel(`${chapterName} — Offline (${localQs.length})`);
    setActiveQuestions(localQs);
  };

  const handleRandomHighRoi = () => {
    const pool = liveAiMode
      ? HIGH_WEIGHTAGE_CHAPTERS
      : HIGH_WEIGHTAGE_CHAPTERS.filter(
          (c) => getChapterQuestions(allQuestions, c.name).length > 0
        );
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) launchChapter(pick.name, pick.subject);
  };

  if (activeQuestions) {
    return (
      <MixedTestEngine
        allQuestions={allQuestions}
        geminiApiKey={userState.geminiApiKey}
        geminiModel={userState.geminiModel}
        liveAiMode={liveAiMode}
        onToggleLiveAiMode={onToggleLiveAiMode}
        availableGeminiModels={userState.availableGeminiModels}
        onSyncGeminiModels={onSyncGeminiModels}
        onSaveCustomQuestions={onSaveCustomQuestions}
        onCompleteSession={onCompleteSession}
        onTagRootCause={onTagRootCause}
        onSavePersonalNote={onSavePersonalNote}
        onRenameSavedTest={onRenameSavedTest}
        onBookmarkQuestion={onBookmarkQuestion}
        onTriggerPrint={onTriggerPrint}
        onDownloadBackupJson={onDownloadBackupJson}
        onOpenSettings={onOpenSettings}
        initialQuestions={activeQuestions}
        initialLabel={activeChapterLabel}
        initialMode="chapter-sniper"
        initialActiveModel={activeModel}
        initialBatchLoading={batchLoading}
        initialBatchError={batchError}
        onRetryBackgroundBatch={
          activeTarget
            ? () => void fetchBatch2(tokenRef.current, activeTarget.name, activeTarget.subject, activeQuestions)
            : undefined
        }
        onExit={() => {
          tokenRef.current++;
          setBatchLoading(false);
          setActiveQuestions(null);
          onClearPreselected();
        }}
      />
    );
  }

  const filteredChapters = CHAPTER_LIST.filter((c) =>
    subjectTab === 'All' ? true : c.subject === subjectTab
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <section className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#1A1625] via-[#101624] to-[#0B1120] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-950/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Crosshair className="h-3 w-3" />
              Mode 2 — 80% Pattern Coverage
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              "Best 10" Chapter Sniper
            </h1>
            <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
              Master the <strong className="text-slate-200">10 decisive recurring archetypes</strong> of any chapter.
              Full offline Best-10 sets are pre-loaded for <strong className="text-cyan-300">Current Electricity</strong>,{' '}
              <strong className="text-emerald-300">Coordination Compounds</strong>, and{' '}
              <strong className="text-amber-300">Vectors & 3D (Lines only)</strong> — plus AI Best-10 generation for every chapter!
            </p>
          </div>
          <button
            onClick={handleRandomHighRoi}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all cursor-pointer shrink-0"
          >
            <Dices className="h-4 w-4" />
            Random High-ROI Chapter
          </button>
        </div>

        {/* Subject filter + Live AI toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Physics', 'Chemistry', 'Mathematics'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setSubjectTab(tab)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  subjectTab === tab
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button
            onClick={() => onToggleLiveAiMode?.(!liveAiMode)}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
              liveAiMode
                ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                liveAiMode ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
              }`}
            />
            {liveAiMode
              ? `Live AI: ON (${userState.geminiModel || DEFAULT_GEMINI_MODEL})`
              : 'Live AI: OFF (Offline Bank)'}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-500/45 bg-rose-950/35 p-4 space-y-2.5 text-xs text-rose-100">
            <div className="flex items-start gap-2 font-bold text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>Live AI Generation Failed (No silent offline fallback)</span>
            </div>
            <p className="text-rose-200/90 break-words">{errorMsg}</p>
            {errorAttempts.length > 0 && (
              <div className="rounded-lg border border-rose-500/25 bg-slate-950/60 p-2.5 space-y-1 font-mono text-[11px]">
                {errorAttempts.map((a, i) => (
                  <div key={i}>
                    <span className="text-amber-300">{a.model}</span>{' '}
                    <span className="text-rose-400">[{a.status}]</span>: {a.message}
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {lastFailedChapter && (
                <button
                  onClick={() =>
                    void handleGenerateBest10(lastFailedChapter.name, lastFailedChapter.subject)
                  }
                  disabled={generatingChapter !== null}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry AI Generation
                </button>
              )}
              <button
                onClick={onOpenSettings}
                className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Check API Key & Model
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Chapter Cards Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredChapters.map((ch) => {
          const stats = userState.chapterStats[ch.name];
          const mastery = stats ? stats.accuracy : 0;
          const qCount = getChapterQuestions(allQuestions, ch.name).length;
          const isFullBest10 = qCount >= 10;
          const isGenerating = generatingChapter === ch.name;

          const subjectBadge =
            ch.subject === 'Physics'
              ? 'text-cyan-300 bg-cyan-950/50 border-cyan-500/30'
              : ch.subject === 'Chemistry'
                ? 'text-emerald-300 bg-emerald-950/50 border-emerald-500/30'
                : 'text-violet-300 bg-violet-950/50 border-violet-500/30';

          const barColor =
            mastery > 80
              ? 'bg-emerald-400'
              : mastery >= 60
                ? 'bg-amber-400'
                : mastery > 0
                  ? 'bg-rose-500'
                  : 'bg-slate-700';

          return (
            <div
              key={ch.name}
              className={`rounded-2xl border bg-[#101624] p-4 flex flex-col justify-between transition-all ${
                isFullBest10
                  ? 'border-amber-500/40 hover:border-amber-400'
                  : 'border-slate-800 hover:border-slate-600'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${subjectBadge}`}>
                    {ch.subject} • Class {ch.classLevel}
                  </span>
                  {ch.highWeightage && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      High-ROI
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-100">{ch.name}</h3>
                <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                  {ch.roiNote}
                </p>

                {/* Mastery Bar */}
                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-slate-400">
                      Mastery ({stats?.attempts ?? 0} solved)
                    </span>
                    <span className="font-mono font-bold text-slate-200">
                      {stats ? `${mastery}%` : '—'}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${stats ? Math.max(6, mastery) : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                {liveAiMode ? (
                  <button
                    onClick={() => void handleGenerateBest10(ch.name, ch.subject)}
                    disabled={isGenerating}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-500 px-3 py-2 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Generating Q1–Q5…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Live AI Best 10 (2×5)
                      </>
                    )}
                  </button>
                ) : qCount > 0 ? (
                  <button
                    onClick={() => launchChapter(ch.name, ch.subject)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isFullBest10
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                    }`}
                  >
                    {isFullBest10 ? 'Offline Best 10' : `Offline ${qCount} Qs`}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => void handleGenerateBest10(ch.name, ch.subject)}
                    disabled={isGenerating}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-violet-500/35 bg-violet-950/30 px-3 py-2 text-xs font-bold text-violet-300 hover:bg-violet-900/40 disabled:opacity-50 cursor-pointer"
                  >
                    {isGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    AI Best 10
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
