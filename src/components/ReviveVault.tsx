import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  MoonStar,
  Play,
  CheckCircle2,
  Clock,
  Tag,
  Trash2,
  Sparkles,
} from 'lucide-react';
import {
  ArcadeCard,
  ArcadeGameType,
  Question,
  ReviveItem,
  RootCauseTag,
  SRStage,
  TestSessionResult,
  UserState,
} from '../types';
import { ALL_ARCADE_CARDS } from '../data/arcadeIndex';
import { shuffleArray } from '../data/questionsIndex';
import { MixedTestEngine } from './MixedTestEngine';
import { FormulaArcade } from './FormulaArcade';

interface ReviveVaultProps {
  userState: UserState;
  allQuestions: Question[];
  onSaveCustomQuestions: (qs: Question[]) => void;
  onCompleteSession: (result: TestSessionResult) => void;
  onTagRootCause: (question: Question, tag: RootCauseTag) => void;
  onRecordArcadeResult: (card: ArcadeCard, isCorrect: boolean, xpEarned: number) => void;
  onCompleteArcadeRound: (gameType: ArcadeGameType, bestCombo: number) => void;
  onRemoveVaultItem: (id: string) => void;
  onOpenSettings: () => void;
}

const STAGE_META: Record<SRStage, { label: string; badge: string }> = {
  0: {
    label: 'Due Now',
    badge: 'border-rose-500/40 bg-rose-950/50 text-rose-300',
  },
  1: {
    label: '+1 Day',
    badge: 'border-amber-500/40 bg-amber-950/40 text-amber-300',
  },
  2: {
    label: '+3 Days',
    badge: 'border-cyan-500/40 bg-cyan-950/40 text-cyan-300',
  },
  3: {
    label: 'Mastered',
    badge: 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300',
  },
};

export const ReviveVault: React.FC<ReviveVaultProps> = ({
  userState,
  allQuestions,
  onSaveCustomQuestions,
  onCompleteSession,
  onTagRootCause,
  onRecordArcadeResult,
  onCompleteArcadeRound,
  onRemoveVaultItem,
  onOpenSettings,
}) => {
  const [filterStage, setFilterStage] = useState<'all' | 'due' | 'mastered'>('due');
  const [activeReviveQs, setActiveReviveQs] = useState<Question[] | null>(null);
  const [activeBedtimeDeck, setActiveBedtimeDeck] = useState<ArcadeCard[] | null>(null);

  const items = useMemo(
    () =>
      Object.values(userState.reviveVault).sort((a, b) => {
        if (a.stage !== b.stage) return a.stage - b.stage;
        return b.addedAt - a.addedAt;
      }),
    [userState.reviveVault]
  );

  const now = Date.now();
  const isDue = (item: ReviveItem) => item.stage < 3 && item.dueAt <= now;

  const dueQuestions = useMemo(() => {
    const out: Question[] = [];
    for (const item of items) {
      if (item.itemType === 'question' && isDue(item)) {
        const q =
          item.questionSnapshot ??
          allQuestions.find((qq) => qq.id === item.id);
        if (q) out.push(q);
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, allQuestions]);

  const stageCounts = useMemo(() => {
    const counts: Record<SRStage, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
    for (const it of items) counts[it.stage]++;
    return counts;
  }, [items]);

  const handleLaunchBedtimeFlush = () => {
    const cutoff48h = Date.now() - 48 * 60 * 60 * 1000;
    const missedFormulas: ArcadeCard[] = [];

    // Prioritize missed formulas from the last 48 hours first
    for (const it of items) {
      if (it.itemType === 'arcade' && it.stage < 3 && it.addedAt >= cutoff48h) {
        const card =
          it.arcadeSnapshot ?? ALL_ARCADE_CARDS.find((c) => c.id === it.id);
        if (card) missedFormulas.push(card);
      }
    }
    // Add older unmastered vault cards next
    for (const it of items) {
      if (
        it.itemType === 'arcade' &&
        it.stage < 3 &&
        it.addedAt < cutoff48h &&
        !missedFormulas.some((c) => c.id === it.id)
      ) {
        const card =
          it.arcadeSnapshot ?? ALL_ARCADE_CARDS.find((c) => c.id === it.id);
        if (card) missedFormulas.push(card);
      }
    }

    // Pad up to 8 cards with high-yield shuffled cards so it's always a crisp 5-minute flush
    if (missedFormulas.length < 8) {
      const usedIds = new Set(missedFormulas.map((c) => c.id));
      const extras = shuffleArray(
        ALL_ARCADE_CARDS.filter((c) => !usedIds.has(c.id))
      );
      missedFormulas.push(...extras.slice(0, 8 - missedFormulas.length));
    }

    setActiveBedtimeDeck(missedFormulas.slice(0, 10));
  };

  if (activeReviveQs) {
    return (
      <MixedTestEngine
        allQuestions={allQuestions}
        geminiApiKey={userState.geminiApiKey}
        geminiModel={userState.geminiModel}
        onSaveCustomQuestions={onSaveCustomQuestions}
        onCompleteSession={onCompleteSession}
        onTagRootCause={onTagRootCause}
        onOpenSettings={onOpenSettings}
        initialQuestions={activeReviveQs}
        initialLabel={`Revive Vault Drill (${activeReviveQs.length} Due Qs)`}
        initialMode="revive-vault"
        onExit={() => setActiveReviveQs(null)}
      />
    );
  }

  if (activeBedtimeDeck) {
    return (
      <FormulaArcade
        customDeck={activeBedtimeDeck}
        customDeckTitle="5-Minute Bedtime Formula Flush"
        onRecordArcadeResult={onRecordArcadeResult}
        onCompleteArcadeRound={onCompleteArcadeRound}
        onExitCustomDeck={() => setActiveBedtimeDeck(null)}
      />
    );
  }

  const displayedItems = items.filter((it) => {
    if (filterStage === 'due') return isDue(it);
    if (filterStage === 'mastered') return it.stage === 3;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <section className="rounded-2xl border border-rose-500/25 bg-gradient-to-br from-[#1F1522] via-[#101624] to-[#0B1120] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-950/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
              <ShieldCheck className="h-3 w-3" />
              Mode 4 — Spaced-Repetition Leak Stopper
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Adaptive Revive Vault
            </h1>
            <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
              Every wrong question, slow (&gt;2.5 min) question, and missed formula automatically enters the queue:{' '}
              <strong className="text-rose-300">Due Now</strong> →{' '}
              <strong className="text-amber-300">+1 Day</strong> →{' '}
              <strong className="text-cyan-300">+3 Days</strong> →{' '}
              <strong className="text-emerald-300">Mastered</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleLaunchBedtimeFlush}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-violet-500/20 hover:brightness-110 cursor-pointer"
            >
              <MoonStar className="h-4 w-4" />
              5-Min Bedtime Formula Flush
            </button>
            <button
              onClick={() => setActiveReviveQs(dueQuestions.slice(0, 10))}
              disabled={dueQuestions.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-rose-400 disabled:opacity-40 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-white" />
              Revive {dueQuestions.length} Due Qs
            </button>
          </div>
        </div>

        {/* SR Pipeline Counts */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {([0, 1, 2, 3] as SRStage[]).map((st) => (
            <div
              key={st}
              className={`rounded-xl border px-3.5 py-3 ${STAGE_META[st].badge}`}
            >
              <div className="font-mono text-2xl font-extrabold">{stageCounts[st]}</div>
              <div className="text-[11px] font-semibold opacity-90">{STAGE_META[st].label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {(
          [
            { id: 'due', label: `Due Now (${items.filter(isDue).length})` },
            { id: 'all', label: `All Vault (${items.length})` },
            { id: 'mastered', label: `Mastered (${stageCounts[3]})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStage(tab.id)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              filterStage === tab.id
                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Vault List */}
      {displayedItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#101624] p-10 text-center space-y-2">
          <CheckCircle2 className="h-9 w-9 text-emerald-400 mx-auto" />
          <div className="text-base font-bold text-slate-100">
            {items.length === 0
              ? 'Your Vault is spotless right now!'
              : 'Zero items in this filter.'}
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Attempt a <strong className="text-cyan-300">Mixed 10 Sprint</strong> or{' '}
            <strong className="text-violet-300">Recall Arcade</strong> blitz — any mistake or slow question gets captured automatically. You can still run the{' '}
            <strong>5-Min Bedtime Formula Flush</strong> anytime!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedItems.map((it) => {
            const meta = STAGE_META[it.stage];
            return (
              <div
                key={it.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#101624] px-4 py-3.5 hover:border-slate-700 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badge}`}>
                      {meta.label}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                      {it.itemType === 'question' ? 'CBT Question' : 'Formula / Trap Card'}
                    </span>
                    <span className="text-xs font-bold text-slate-200">
                      {it.subject} • {it.chapter}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    {it.reasons.includes('wrong') && (
                      <span className="text-rose-300">• Wrong</span>
                    )}
                    {it.reasons.includes('slow') && (
                      <span className="text-amber-300 inline-flex items-center gap-0.5">
                        • <Clock className="h-3 w-3" /> Slow (&gt;2.5m)
                      </span>
                    )}
                    {it.reasons.includes('missed-formula') && (
                      <span className="text-violet-300 inline-flex items-center gap-0.5">
                        • <Sparkles className="h-3 w-3" /> Missed Formula
                      </span>
                    )}
                    {it.rootCause && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-950/50 border border-amber-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                        <Tag className="h-2.5 w-2.5" />
                        {it.rootCause}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onRemoveVaultItem(it.id)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-300 cursor-pointer"
                  title="Remove from Vault"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
