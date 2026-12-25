import React from 'react';
import {
  Zap,
  Crosshair,
  Gamepad2,
  ShieldCheck,
  Flame,
  ArrowRight,
  Target,
  CheckCircle2,
  Circle,
  Trophy,
  AlertTriangle,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { AppView, ReadinessBucket, UserState } from '../types';
import { getChapterReadinessSummary, getRankInfo, RANKS } from '../lib/storage';

interface DashboardProps {
  userState: UserState;
  dueVaultCount: number;
  totalSeedQuestions: number;
  totalArcadeCards: number;
  onNavigate: (view: AppView) => void;
  onLaunchChapter: (chapterName: string) => void;
  onOpenSettings: () => void;
}

const BUCKET_STYLES: Record<
  ReadinessBucket,
  { label: string; color: string; bar: string; pill: string; sub: string }
> = {
  Untouched: {
    label: 'Untouched',
    color: 'text-slate-400',
    bar: 'bg-slate-600',
    pill: 'bg-slate-900 border-slate-700/70 text-slate-300 hover:border-cyan-500/50',
    sub: 'Not tested yet',
  },
  Shaky: {
    label: 'Shaky (<60%)',
    color: 'text-rose-300',
    bar: 'bg-rose-500',
    pill: 'bg-rose-950/35 border-rose-500/35 text-rose-200 hover:border-rose-400',
    sub: 'Needs triage',
  },
  'Battle-Ready': {
    label: 'Battle-Ready (60–80%)',
    color: 'text-amber-300',
    bar: 'bg-amber-400',
    pill: 'bg-amber-950/30 border-amber-500/35 text-amber-200 hover:border-amber-400',
    sub: 'Almost locked',
  },
  Locked: {
    label: 'Locked (>80%)',
    color: 'text-emerald-300',
    bar: 'bg-emerald-400',
    pill: 'bg-emerald-950/30 border-emerald-500/35 text-emerald-200 hover:border-emerald-400',
    sub: 'Exam ready',
  },
};

export const Dashboard: React.FC<DashboardProps> = ({
  userState,
  dueVaultCount,
  totalSeedQuestions,
  totalArcadeCards,
  onNavigate,
  onLaunchChapter,
  onOpenSettings,
}) => {
  const rank = getRankInfo(userState.xp);
  const nextRank = RANKS.find((r) => r.minXp > userState.xp);
  const rankProgressPct = rank.nextXp
    ? Math.min(100, Math.round(((userState.xp - rank.minXp) / (rank.nextXp - rank.minXp)) * 100))
    : 100;

  const { total: totalHighChapters, buckets } = getChapterReadinessSummary(userState);

  const mixedDone = userState.dailyProgress.mixedSprintsCompleted >= 1;
  const blitzDone = userState.dailyProgress.formulaBlitzCompleted >= 1;
  const goalComplete = mixedDone && blitzDone;

  const overallAccuracy =
    userState.totalQuestionsSolved > 0
      ? Math.round((userState.totalCorrect / userState.totalQuestionsSolved) * 100)
      : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Focus Strip */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* Daily Micro-Goal Card */}
        <div className="lg:col-span-2 rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#101A2E] via-[#0F172A] to-[#0B1120] p-5 sm:p-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                <Target className="h-3 w-3" />
                Zero-Overwhelm Daily Micro-Goal (~20 mins)
              </div>
              <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {goalComplete
                  ? 'Daily Mission Complete 🔥'
                  : 'Wake Up 2 Years of Memory.'}
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-slate-400">
                Stop re-watching passive one-shots. Beat NTA’s <strong className="text-slate-200">Bloom’s L3–L4 traps</strong> with
                one interleaved sprint and one fast formula blitz every day until Jan 20.
              </p>
            </div>
            <button
              onClick={() => onNavigate('mixed-sprint')}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 hover:brightness-110 transition-all cursor-pointer animate-pulse-glow"
            >
              Start Mixed 10
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* 2 Micro-goal steps */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => onNavigate('mixed-sprint')}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                mixedDone
                  ? 'border-emerald-500/40 bg-emerald-950/25'
                  : 'border-slate-700/80 bg-slate-900/60 hover:border-cyan-500/40'
              }`}
            >
              {mixedDone ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-slate-500 shrink-0" />
              )}
              <div>
                <div className={`text-xs font-bold ${mixedDone ? 'text-emerald-300' : 'text-slate-200'}`}>
                  1× Interleaved "Mixed 10" Sprint
                </div>
                <div className="text-[11px] text-slate-400">
                  {userState.dailyProgress.mixedSprintsCompleted} completed today • ~12–15 min
                </div>
              </div>
            </button>

            <button
              onClick={() => onNavigate('formula-arcade')}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                blitzDone
                  ? 'border-emerald-500/40 bg-emerald-950/25'
                  : 'border-slate-700/80 bg-slate-900/60 hover:border-amber-500/40'
              }`}
            >
              {blitzDone ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-slate-500 shrink-0" />
              )}
              <div>
                <div className={`text-xs font-bold ${blitzDone ? 'text-emerald-300' : 'text-slate-200'}`}>
                  1× Recall Arcade Formula Blitz
                </div>
                <div className="text-[11px] text-slate-400">
                  {userState.dailyProgress.formulaBlitzCompleted} completed today • ~3 min
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Rank & Momentum Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#101624] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Percentile-Mindset Rank
              </span>
              <Trophy className={`h-4 w-4 ${rank.color}`} />
            </div>
            <div className={`mt-2 text-2xl font-extrabold tracking-tight ${rank.color}`}>
              {rank.title}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-white">{userState.xp} XP</span>
              {nextRank ? (
                <span className="text-xs text-slate-400">
                  {nextRank.minXp - userState.xp} XP to <strong className="text-slate-300">{nextRank.title}</strong>
                </span>
              ) : (
                <span className="text-xs text-violet-300 font-semibold">Max Rank Achieved!</span>
              )}
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-400 transition-all duration-500"
                style={{ width: `${rankProgressPct}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="font-mono text-base font-bold text-orange-300 flex items-center justify-center gap-1">
                <Flame className="h-3.5 w-3.5" />
                {userState.streakDays}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Day Streak</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="font-mono text-base font-bold text-cyan-300">
                {overallAccuracy}%
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Accuracy</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="font-mono text-base font-bold text-amber-300">
                {userState.bestCombo}x
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Best Combo</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Game Modes Grid */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Active Recall Modes
          </h2>
          <span className="text-xs text-slate-500">
            Offline Bank: <strong className="text-slate-300">{totalSeedQuestions + userState.customQuestions.length}</strong> L3–L4 Qs •{' '}
            <strong className="text-slate-300">{totalArcadeCards}</strong> Arcade Cards
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Mode 1 */}
          <button
            onClick={() => onNavigate('mixed-sprint')}
            className="group rounded-2xl border border-slate-800 bg-[#101624] p-5 text-left transition-all hover:border-cyan-500/50 hover:bg-[#131C30] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                  <Zap className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                  Mode 1
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                Interleaved "Mixed 10"
              </h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Random high-weightage Class 11 & 12 L3–L4 sprint with Anti-Freeze Recall Ladder, +4/−1 CBT scoring, and Trap Autopsy.
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-cyan-400 gap-1">
              Launch Sprint <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          {/* Mode 2 */}
          <button
            onClick={() => onNavigate('chapter-sniper')}
            className="group rounded-2xl border border-slate-800 bg-[#101624] p-5 text-left transition-all hover:border-amber-500/50 hover:bg-[#171C2A] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
                  <Crosshair className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  Mode 2
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                "Best 10" Chapter Sniper
              </h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Hit a random High-ROI chapter and master its 10 most decisive recurring JEE Main archetypes (~80% coverage).
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-amber-400 gap-1">
              Snipe Chapter <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          {/* Mode 3 */}
          <button
            onClick={() => onNavigate('formula-arcade')}
            className="group rounded-2xl border border-slate-800 bg-[#101624] p-5 text-left transition-all hover:border-violet-500/50 hover:bg-[#17152D] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-300">
                  <Gamepad2 className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300 bg-violet-950/60 border border-violet-500/30 px-2 py-0.5 rounded-full">
                  Mode 3
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-100 group-hover:text-violet-300 transition-colors">
                2-Year Recall Arcade
              </h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Formula Blank Blitz (15s), Trigger Sniper (10s), and NTA Trap Detector (True or Lie?) for instant recall speed.
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-violet-300 gap-1">
              Enter Arcade <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          {/* Mode 4 */}
          <button
            onClick={() => onNavigate('revive-vault')}
            className="group rounded-2xl border border-slate-800 bg-[#101624] p-5 text-left transition-all hover:border-rose-500/50 hover:bg-[#1C1422] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  dueVaultCount > 0
                    ? 'text-rose-200 bg-rose-600/80 border-rose-400/50'
                    : 'text-emerald-300 bg-emerald-950/60 border-emerald-500/30'
                }`}>
                  {dueVaultCount > 0 ? `${dueVaultCount} Due` : 'Clear'}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-100 group-hover:text-rose-300 transition-colors">
                "Leak-Stopper" Vault
              </h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Spaced-repetition queue catching wrong, slow (&gt;2.5m), and missed formulas. Includes 5-Min Bedtime Flush.
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-rose-300 gap-1">
              Revive Leaks <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </div>
      </section>

      {/* Honest "Readiness Radar" */}
      <section className="rounded-2xl border border-slate-800 bg-[#101624] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              Honest High-Weightage Readiness Radar
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {totalHighChapters} Priority Pool chapters weighted at <strong className="text-cyan-300">75%</strong> in random sprints (click any chapter to snipe it).
            </p>
          </div>
          {!userState.geminiApiKey && (
            <button
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-950/30 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-950/50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Add Gemini Key for Infinite Qs
            </button>
          )}
        </div>

        {/* Stacked bar */}
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800 mb-5">
          {(['Locked', 'Battle-Ready', 'Shaky', 'Untouched'] as ReadinessBucket[]).map((b) => {
            const pct = (buckets[b].length / totalHighChapters) * 100;
            if (pct === 0) return null;
            return (
              <div
                key={b}
                className={`${BUCKET_STYLES[b].bar} transition-all duration-500`}
                style={{ width: `${pct}%` }}
                title={`${BUCKET_STYLES[b].label}: ${buckets[b].length} chapters`}
              />
            );
          })}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {(['Shaky', 'Battle-Ready', 'Locked', 'Untouched'] as ReadinessBucket[]).map((b) => {
            const style = BUCKET_STYLES[b];
            const chapters = buckets[b];
            return (
              <div
                key={b}
                className="rounded-xl border border-slate-800/90 bg-slate-950/40 p-3.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold flex items-center gap-1.5 ${style.color}`}>
                    <span className={`h-2 w-2 rounded-full ${style.bar}`} />
                    {style.label}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-300">
                    {chapters.length}
                  </span>
                </div>
                {chapters.length === 0 ? (
                  <div className="text-[11px] text-slate-600 italic py-2">
                    None here yet — keep testing.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {chapters.map((ch) => {
                      const st = userState.chapterStats[ch.name];
                      return (
                        <button
                          key={ch.name}
                          onClick={() => onLaunchChapter(ch.name)}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer text-left ${style.pill}`}
                          title={`${ch.subject} • ${ch.roiNote}`}
                        >
                          {ch.name.replace(' & ', ' / ').replace('Aldehydes, Ketones / Carboxylic Acids', 'Aldehydes & Acids').replace('General Organic Chemistry (GOC)', 'GOC').replace('Quadratic Equations / Complex Numbers', 'Quadratic & Complex').replace('Definite / Indefinite Integration', 'Integration').replace('Semiconductors / Logic Gates', 'Semiconductors')}
                          {st ? <span className="ml-1 font-mono opacity-80">{st.accuracy}%</span> : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Strategy nudge for average student */}
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-500/20 bg-amber-950/15 px-3.5 py-2.5 text-xs text-amber-200/90">
          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
          <span>
            <strong>25-Day Rule:</strong> Do NOT touch deleted syllabus topics (Carnot, Planes in 3D, Solid State, Transistors). Locking just <strong>15–18 High-Weightage chapters</strong> at &gt;75% accuracy puts you cleanly past the 97–98.5%ile threshold.
          </span>
        </div>
      </section>
    </div>
  );
};
