import {
  AttemptRecord,
  DailyProgress,
  MistakeLedgerItem,
  Question,
  RankInfo,
  ReadinessBucket,
  ReviveItem,
  RootCauseTag,
  SavedTest,
  SavedTestEntry,
  SRStage,
  Subject,
  TestSessionResult,
  UserState,
  ArcadeCard,
} from '../types';
import { CHAPTER_LIST } from '../data/syllabus';

const STORAGE_KEY = 'jee_recallforge_2027_state_v1';

export const RANKS: RankInfo[] = [
  {
    title: 'Formula Rust',
    minXp: 0,
    nextXp: 150,
    color: 'text-slate-300',
    badge: 'bg-slate-800 border-slate-600/60 text-slate-300',
  },
  {
    title: 'Pattern Spotter',
    minXp: 150,
    nextXp: 450,
    color: 'text-cyan-300',
    badge: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
  },
  {
    title: 'Trap Dodger',
    minXp: 450,
    nextXp: 900,
    color: 'text-emerald-300',
    badge: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300',
  },
  {
    title: 'CBT Tactician',
    minXp: 900,
    nextXp: 1600,
    color: 'text-amber-300',
    badge: 'bg-amber-950/60 border-amber-500/40 text-amber-300',
  },
  {
    title: '99%ile Strategist',
    minXp: 1600,
    nextXp: null,
    color: 'text-violet-300',
    badge: 'bg-violet-950/60 border-violet-400/50 text-violet-200',
  },
];

export function getRankInfo(xp: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialDailyProgress(): DailyProgress {
  return {
    dateKey: getTodayKey(),
    mixedSprintsCompleted: 0,
    formulaBlitzCompleted: 0,
    questionsSolved: 0,
    xpEarned: 0,
  };
}

export function createDefaultState(): UserState {
  return {
    xp: 0,
    streakDays: 0,
    lastActiveDate: '',
    bestCombo: 0,
    totalQuestionsSolved: 0,
    totalCorrect: 0,
    totalSessions: 0,
    chapterStats: {},
    reviveVault: {},
    customQuestions: [],
    dailyProgress: createInitialDailyProgress(),
    sessionHistory: [],
    savedTests: [],
    mistakeLedger: [],
    geminiApiKey: '',
    geminiModel: 'gemini-helium',
    liveAiMode: true,
    availableGeminiModels: [],
  };
}

function normalizeStoredModel(model?: string): string {
  const clean = (model ?? '').replace(/^models\//i, '').trim();
  if (!clean || clean === 'gemini-3.8-flash' || clean.startsWith('gemini-2.5') || clean.startsWith('gemini-2.0')) {
    return 'gemini-helium';
  }
  return clean;
}

export function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const base = createDefaultState();
    const today = getTodayKey();
    const daily =
      parsed.dailyProgress?.dateKey === today
        ? { ...base.dailyProgress, ...parsed.dailyProgress }
        : base.dailyProgress;

    // Validate streak continuity
    let streak = parsed.streakDays ?? 0;
    if (parsed.lastActiveDate && parsed.lastActiveDate !== today) {
      const last = new Date(parsed.lastActiveDate + 'T00:00:00');
      const now = new Date(today + 'T00:00:00');
      const diffDays = Math.round((now.getTime() - last.getTime()) / 86400000);
      if (diffDays > 1) streak = 0;
    }

    return {
      ...base,
      ...parsed,
      geminiModel: normalizeStoredModel(parsed.geminiModel),
      liveAiMode: parsed.liveAiMode !== false,
      availableGeminiModels: Array.isArray(parsed.availableGeminiModels)
        ? parsed.availableGeminiModels
        : [],
      streakDays: streak,
      dailyProgress: daily,
      chapterStats: parsed.chapterStats ?? {},
      reviveVault: parsed.reviveVault ?? {},
      customQuestions: parsed.customQuestions ?? [],
      sessionHistory: (parsed.sessionHistory ?? []).slice(0, 20),
      savedTests: Array.isArray(parsed.savedTests) ? parsed.savedTests : [],
      mistakeLedger: Array.isArray(parsed.mistakeLedger) ? parsed.mistakeLedger : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not persist to localStorage:', e);
  }
}

export function exportUserStateJson(state: UserState): string {
  return JSON.stringify(
    {
      app: 'JEE RecallForge 2027',
      version: 1,
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2
  );
}

export function parseImportedStateJson(raw: string): UserState | null {
  try {
    const parsed = JSON.parse(raw);
    const candidate = parsed?.state ?? parsed;
    if (!candidate || typeof candidate !== 'object') return null;
    if (typeof candidate.xp !== 'number') return null;
    const base = createDefaultState();
    return {
      ...base,
      ...candidate,
      geminiModel: normalizeStoredModel(candidate.geminiModel),
      liveAiMode: candidate.liveAiMode !== false,
      availableGeminiModels: Array.isArray(candidate.availableGeminiModels)
        ? candidate.availableGeminiModels
        : [],
      chapterStats: candidate.chapterStats ?? {},
      reviveVault: candidate.reviveVault ?? {},
      customQuestions: Array.isArray(candidate.customQuestions)
        ? candidate.customQuestions
        : [],
      sessionHistory: Array.isArray(candidate.sessionHistory)
        ? candidate.sessionHistory.slice(0, 20)
        : [],
      savedTests: Array.isArray(candidate.savedTests) ? candidate.savedTests : [],
      mistakeLedger: Array.isArray(candidate.mistakeLedger) ? candidate.mistakeLedger : [],
    };
  } catch {
    return null;
  }
}

export function touchStreak(state: UserState): UserState {
  const today = getTodayKey();
  if (state.lastActiveDate === today) return state;

  let streak = state.streakDays;
  if (!state.lastActiveDate) {
    streak = 1;
  } else {
    const last = new Date(state.lastActiveDate + 'T00:00:00');
    const now = new Date(today + 'T00:00:00');
    const diff = Math.round((now.getTime() - last.getTime()) / 86400000);
    streak = diff === 1 ? streak + 1 : 1;
  }

  return {
    ...state,
    lastActiveDate: today,
    streakDays: streak,
    dailyProgress:
      state.dailyProgress.dateKey === today
        ? state.dailyProgress
        : createInitialDailyProgress(),
  };
}

export function addXp(state: UserState, delta: number): UserState {
  const touched = touchStreak(state);
  const actual = Math.max(0, touched.xp + delta);
  return {
    ...touched,
    xp: actual,
    dailyProgress: {
      ...touched.dailyProgress,
      xpEarned: Math.max(0, touched.dailyProgress.xpEarned + delta),
    },
  };
}

export function getReadinessBucket(accuracy: number, attempts: number): ReadinessBucket {
  if (attempts === 0) return 'Untouched';
  if (accuracy < 60) return 'Shaky';
  if (accuracy <= 80) return 'Battle-Ready';
  return 'Locked';
}

export function getChapterReadinessSummary(state: UserState) {
  const highWeight = CHAPTER_LIST.filter((c) => c.highWeightage);
  const buckets: Record<ReadinessBucket, typeof highWeight> = {
    Untouched: [],
    Shaky: [],
    'Battle-Ready': [],
    Locked: [],
  };

  for (const ch of highWeight) {
    const st = state.chapterStats[ch.name];
    const bucket = st ? getReadinessBucket(st.accuracy, st.attempts) : 'Untouched';
    buckets[bucket].push(ch);
  }

  return { total: highWeight.length, buckets };
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function getNextStageIntervalMs(stage: SRStage): number {
  switch (stage) {
    case 0:
      return 0; // Due Now
    case 1:
      return DAY_MS; // +1 Day
    case 2:
      return 3 * DAY_MS; // +3 Days
    case 3:
      return 365 * DAY_MS; // Mastered
  }
}

export function enqueueQuestionInVault(
  vault: Record<string, ReviveItem>,
  question: Question,
  reason: 'wrong' | 'slow' | 'tagged',
  rootCause?: RootCauseTag
): Record<string, ReviveItem> {
  const existing = vault[question.id];
  const now = Date.now();
  const reasonsSet = new Set(existing?.reasons ?? []);
  reasonsSet.add(reason);

  return {
    ...vault,
    [question.id]: {
      id: question.id,
      itemType: 'question',
      subject: question.subject,
      chapter: question.chapter,
      stage: 0, // Wrong or tagged resets to Due Now
      dueAt: now,
      reasons: Array.from(reasonsSet),
      rootCause: rootCause ?? existing?.rootCause,
      addedAt: existing?.addedAt ?? now,
      lastReviewedAt: existing?.lastReviewedAt,
      questionSnapshot: question,
    },
  };
}

export function enqueueArcadeInVault(
  vault: Record<string, ReviveItem>,
  card: ArcadeCard
): Record<string, ReviveItem> {
  const existing = vault[card.id];
  const now = Date.now();
  const reasonsSet = new Set(existing?.reasons ?? []);
  reasonsSet.add('missed-formula');

  return {
    ...vault,
    [card.id]: {
      id: card.id,
      itemType: 'arcade',
      subject: card.subject,
      chapter: card.chapter,
      stage: 0,
      dueAt: now,
      reasons: Array.from(reasonsSet),
      addedAt: existing?.addedAt ?? now,
      lastReviewedAt: existing?.lastReviewedAt,
      arcadeSnapshot: card,
    },
  };
}

export function advanceVaultItem(
  vault: Record<string, ReviveItem>,
  itemId: string,
  recalledCorrectly: boolean
): Record<string, ReviveItem> {
  const existing = vault[itemId];
  if (!existing) return vault;
  const now = Date.now();
  const nextStage: SRStage = recalledCorrectly
    ? (Math.min(3, existing.stage + 1) as SRStage)
    : 0;

  return {
    ...vault,
    [itemId]: {
      ...existing,
      stage: nextStage,
      dueAt: now + getNextStageIntervalMs(nextStage),
      lastReviewedAt: now,
    },
  };
}

export function normalizeQuestionKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9\\]+/g, '')
    .slice(0, 160);
}

export function buildAutoTestTitle(result: TestSessionResult): string {
  const dt = new Date(result.timestamp);
  const datePart = dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const timePart = dt.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  let prefix = 'Mixed-10 Sprint';
  if (result.mode === 'chapter-sniper') {
    prefix = result.chapter ? `Best-10: ${result.chapter}` : result.label || 'Chapter Sniper';
  } else if (result.mode === 'revive-vault') {
    prefix = 'Revive Vault Drill';
  } else if (result.mode === 'mistake-retest') {
    prefix = 'Mistake Re-Test';
  } else if (result.subjectFilter && result.subjectFilter !== 'Mixed') {
    prefix = `${result.subjectFilter} Sprint`;
  }

  return `${prefix} • ${datePart}, ${timePart}`;
}

export function upsertMistakeInLedger(
  ledger: MistakeLedgerItem[],
  params: {
    question: Question;
    sourceTestId: string;
    sourceTestTitle: string;
    userWrongChoiceIndex: number | null;
    reason: 'wrong' | 'skipped' | 'bookmarked';
    mistakeTag?: RootCauseTag;
    personalNote?: string;
    timestamp?: number;
  }
): MistakeLedgerItem[] {
  const key = normalizeQuestionKey(params.question.question);
  const now = params.timestamp ?? Date.now();
  const idx = ledger.findIndex((item) => item.normalizedKey === key);

  if (idx !== -1) {
    const existing = ledger[idx];
    const isFailure = params.reason === 'wrong';
    const updated: MistakeLedgerItem = {
      ...existing,
      sourceTestId: params.sourceTestId,
      sourceTestTitle: params.sourceTestTitle,
      userWrongChoiceIndex:
        params.userWrongChoiceIndex !== null
          ? params.userWrongChoiceIndex
          : existing.userWrongChoiceIndex,
      timesFailed: isFailure ? existing.timesFailed + 1 : existing.timesFailed,
      status: isFailure ? 'Unresolved' : existing.status,
      reason: isFailure ? 'wrong' : existing.reason,
      mistakeTag: params.mistakeTag ?? existing.mistakeTag,
      personalNote: params.personalNote ?? existing.personalNote,
      lastReviewedAt: now,
      modelUsed: params.question.modelUsed ?? existing.modelUsed,
    };
    const next = [...ledger];
    next[idx] = updated;
    return next;
  }

  const fresh: MistakeLedgerItem = {
    mistakeId: `mst-${now}-${Math.random().toString(36).slice(2, 7)}`,
    normalizedKey: key,
    sourceTestId: params.sourceTestId,
    sourceTestTitle: params.sourceTestTitle,
    dateAdded: now,
    questionText: params.question.question,
    subject: params.question.subject,
    chapter: params.question.chapter,
    bloomLevel: params.question.bloomLevel,
    options: params.question.options,
    correctIndex: params.question.correctIndex,
    userWrongChoiceIndex: params.userWrongChoiceIndex,
    hint1Concept: params.question.hint1Concept,
    hint2Formula: params.question.hint2Formula,
    solutionSteps: params.question.solutionSteps,
    ntaTrap: params.question.ntaTrap,
    shortcut: params.question.shortcut,
    mistakeTag: params.mistakeTag,
    personalNote: params.personalNote,
    timesFailed: params.reason === 'wrong' ? 1 : 0,
    status: 'Unresolved',
    reason: params.reason,
    lastReviewedAt: now,
    modelUsed: params.question.modelUsed,
  };
  return [fresh, ...ledger];
}

export function recordTestSession(
  state: UserState,
  result: TestSessionResult
): UserState {
  let next = touchStreak(state);
  const nextChapterStats = { ...next.chapterStats };
  let nextVault = { ...next.reviveVault };
  let nextLedger = [...next.mistakeLedger];

  let solvedInSession = 0;
  let correctInSession = 0;
  let wrongInSession = 0;
  let skippedInSession = 0;
  let hintPenalty = 0;

  const autoTitle = result.label && result.label.includes('•')
    ? result.label
    : buildAutoTestTitle(result);

  const entries: SavedTestEntry[] = [];
  let fixedBonusXp = 0;

  for (const att of result.attempts) {
    const q = result.questions.find((item) => item.id === att.questionId);
    if (!q) continue;

    if (att.hintsUsed === 1) hintPenalty += 1;
    if (att.hintsUsed === 2) hintPenalty += 3; // Nudge 1 (-1 XP) + Nudge 2 (-2 XP)

    const status: 'correct' | 'wrong' | 'skipped' =
      att.selectedIndex === null
        ? 'skipped'
        : att.isCorrect
          ? 'correct'
          : 'wrong';

    if (status === 'skipped') {
      skippedInSession++;
    } else {
      solvedInSession++;
      if (status === 'correct') correctInSession++;
      else wrongInSession++;
    }

    entries.push({
      id: q.id,
      questionText: q.question,
      subject: q.subject,
      chapter: q.chapter,
      bloomLevel: q.bloomLevel,
      options: q.options,
      correctIndex: q.correctIndex,
      userSelectedIndex: att.selectedIndex,
      status,
      timeSpentSec: att.timeSpentSec,
      hintsUsed: att.hintsUsed,
      hint1Concept: q.hint1Concept,
      hint2Formula: q.hint2Formula,
      solutionSteps: q.solutionSteps,
      ntaTrap: q.ntaTrap,
      shortcut: q.shortcut,
      mistakeTag: att.rootCause,
      archetype: q.archetype,
      source: q.source,
      modelUsed: q.modelUsed,
      highWeightage: q.highWeightage,
    });

    const prev = nextChapterStats[q.chapter] ?? {
      chapter: q.chapter,
      subject: q.subject,
      attempts: 0,
      correct: 0,
      accuracy: 0,
      lastPracticed: Date.now(),
    };
    const updatedAttempts = prev.attempts + 1;
    const updatedCorrect = prev.correct + (att.isCorrect ? 1 : 0);
    nextChapterStats[q.chapter] = {
      ...prev,
      attempts: updatedAttempts,
      correct: updatedCorrect,
      accuracy: Math.round((updatedCorrect / updatedAttempts) * 100),
      lastPracticed: Date.now(),
    };

    // Auto-extract wrong questions into the separate Mistake Ledger (deduplicated)
    if (status === 'wrong') {
      nextLedger = upsertMistakeInLedger(nextLedger, {
        question: q,
        sourceTestId: result.id,
        sourceTestTitle: autoTitle,
        userWrongChoiceIndex: att.selectedIndex,
        reason: 'wrong',
        mistakeTag: att.rootCause,
        timestamp: result.timestamp,
      });
    } else if (status === 'correct' && att.hintsUsed === 0) {
      // If solved cleanly without hints during a Mistake Re-Test, auto-promote to Fixed ✓
      const qKey = normalizeQuestionKey(q.question);
      const matchIdx = nextLedger.findIndex(
        (m) => m.normalizedKey === qKey && m.status === 'Unresolved'
      );
      if (matchIdx !== -1 && result.mode === 'mistake-retest') {
        nextLedger[matchIdx] = {
          ...nextLedger[matchIdx],
          status: 'Fixed',
          lastReviewedAt: result.timestamp,
        };
        fixedBonusXp += 10;
      }
    }

    // Auto-collect wrong or slow (>2.5 min = 150s) items into Revive Vault
    if (!att.isCorrect) {
      nextVault = enqueueQuestionInVault(
        nextVault,
        q,
        'wrong',
        att.rootCause
      );
    } else if (att.timeSpentSec > 150) {
      nextVault = enqueueQuestionInVault(nextVault, q, 'slow');
    } else if (result.mode === 'revive-vault') {
      nextVault = advanceVaultItem(nextVault, q.id, true);
    }
  }

  const savedTest: SavedTest = {
    testId: result.id,
    title: autoTitle,
    timestamp: result.timestamp,
    mode: result.mode,
    subjectFilter: result.subjectFilter,
    chapter: result.chapter,
    modelUsed:
      result.modelUsed ??
      result.questions.find((q) => q.modelUsed)?.modelUsed,
    stats: {
      score: result.score,
      maxScore: result.maxScore,
      correctCount: correctInSession,
      wrongCount: wrongInSession,
      skippedCount: skippedInSession,
      accuracyPercent: result.accuracy,
      totalTimeSec: result.totalTimeSec,
    },
    entries,
  };

  // XP reward: generous for average student completing a sprint!
  const baseCompletionXp = result.mode === 'mixed-sprint' ? 35 : 25;
  const correctnessXp = correctInSession * 8;
  const netXp = Math.max(5, baseCompletionXp + correctnessXp + fixedBonusXp - hintPenalty);

  next = addXp(next, netXp);

  return {
    ...next,
    totalQuestionsSolved: next.totalQuestionsSolved + solvedInSession,
    totalCorrect: next.totalCorrect + correctInSession,
    totalSessions: next.totalSessions + 1,
    chapterStats: nextChapterStats,
    reviveVault: nextVault,
    savedTests: [savedTest, ...next.savedTests],
    mistakeLedger: nextLedger,
    dailyProgress: {
      ...next.dailyProgress,
      mixedSprintsCompleted:
        next.dailyProgress.mixedSprintsCompleted +
        (result.mode === 'mixed-sprint' ? 1 : 0),
      questionsSolved: next.dailyProgress.questionsSolved + solvedInSession,
    },
    sessionHistory: [result, ...next.sessionHistory].slice(0, 20),
  };
}

export function renameSavedTest(
  state: UserState,
  testId: string,
  newTitle: string
): UserState {
  const clean = newTitle.trim();
  if (!clean) return state;
  return {
    ...state,
    savedTests: state.savedTests.map((t) =>
      t.testId === testId ? { ...t, title: clean } : t
    ),
    mistakeLedger: state.mistakeLedger.map((m) =>
      m.sourceTestId === testId ? { ...m, sourceTestTitle: clean } : m
    ),
  };
}

export function updateSavedEntryMeta(
  state: UserState,
  testId: string,
  question: Question,
  updates: { mistakeTag?: RootCauseTag; personalNote?: string }
): UserState {
  const key = normalizeQuestionKey(question.question);
  const nextSavedTests = state.savedTests.map((t) => {
    if (t.testId !== testId) return t;
    return {
      ...t,
      entries: t.entries.map((e) =>
        e.id === question.id
          ? {
              ...e,
              mistakeTag: updates.mistakeTag ?? e.mistakeTag,
              personalNote:
                updates.personalNote !== undefined
                  ? updates.personalNote
                  : e.personalNote,
            }
          : e
      ),
    };
  });

  const existsInLedger = state.mistakeLedger.some((m) => m.normalizedKey === key);
  const nextLedger = existsInLedger
    ? state.mistakeLedger.map((m) =>
        m.normalizedKey === key
          ? {
              ...m,
              mistakeTag: updates.mistakeTag ?? m.mistakeTag,
              personalNote:
                updates.personalNote !== undefined
                  ? updates.personalNote
                  : m.personalNote,
              lastReviewedAt: Date.now(),
            }
          : m
      )
    : state.mistakeLedger;

  return {
    ...state,
    savedTests: nextSavedTests,
    mistakeLedger: nextLedger,
  };
}

export function getCountdownToExam(nowMs = Date.now()) {
  const examMs = new Date('2027-01-20T09:00:00+05:30').getTime();
  const diff = Math.max(0, examMs - nowMs);
  const days = Math.floor(diff / DAY_MS);
  const hours = Math.floor((diff % DAY_MS) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, isPast: diff === 0 };
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
