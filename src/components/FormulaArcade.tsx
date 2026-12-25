import React, { useEffect, useState } from 'react';
import {
  Gamepad2,
  Zap,
  Crosshair,
  ShieldAlert,
  Flame,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Trophy,
  Clock,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import {
  ArcadeCard,
  ArcadeGameType,
  Subject,
} from '../types';
import {
  BLANK_BLITZ_CARDS,
  TRIGGER_SNIPER_CARDS,
  TRAP_DETECTOR_CARDS,
} from '../data/arcadeIndex';
import { shuffleArray } from '../data/questionsIndex';
import { MathText, PureMath } from './MathText';

interface FormulaArcadeProps {
  onRecordArcadeResult: (card: ArcadeCard, isCorrect: boolean, xpEarned: number) => void;
  onCompleteArcadeRound: (gameType: ArcadeGameType, bestCombo: number) => void;
  customDeck?: ArcadeCard[] | null;
  customDeckTitle?: string;
  onExitCustomDeck?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const FormulaArcade: React.FC<FormulaArcadeProps> = ({
  onRecordArcadeResult,
  onCompleteArcadeRound,
  customDeck = null,
  customDeckTitle,
  onExitCustomDeck,
}) => {
  const [selectedGame, setSelectedGame] = useState<ArcadeGameType | null>(
    customDeck && customDeck.length > 0 ? 'blank-blitz' : null
  );
  const [subjectFilter, setSubjectFilter] = useState<'All' | Subject>('All');

  const [deck, setDeck] = useState<ArcadeCard[]>(customDeck ?? []);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [answered, setAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | boolean | null>(null);
  const [isLastCorrect, setIsLastCorrect] = useState<boolean | null>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [scoreXp, setScoreXp] = useState(0);
  const [hits, setHits] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentCard = deck[index];

  const getRoundDuration = (card?: ArcadeCard) => {
    if (!card) return 15;
    if (card.kind === 'blank') return 15;
    if (card.kind === 'trigger') return 10;
    return 12;
  };

  useEffect(() => {
    if (customDeck && customDeck.length > 0) {
      setDeck(customDeck);
      setIndex(0);
      setSelectedGame('blank-blitz');
      setTimeLeft(getRoundDuration(customDeck[0]));
      setAnswered(false);
      setSelectedOption(null);
      setIsLastCorrect(null);
      setCombo(0);
      setMaxCombo(0);
      setScoreXp(0);
      setHits(0);
      setFinished(false);
    }
  }, [customDeck]);

  const startGame = (gameType: ArcadeGameType) => {
    let source: ArcadeCard[] =
      gameType === 'blank-blitz'
        ? BLANK_BLITZ_CARDS
        : gameType === 'trigger-sniper'
          ? TRIGGER_SNIPER_CARDS
          : TRAP_DETECTOR_CARDS;

    if (subjectFilter !== 'All') {
      source = source.filter((c) => c.subject === subjectFilter);
    }

    const roundCards = shuffleArray(source).slice(0, 10);
    setSelectedGame(gameType);
    setDeck(roundCards);
    setIndex(0);
    setTimeLeft(getRoundDuration(roundCards[0]));
    setAnswered(false);
    setSelectedOption(null);
    setIsLastCorrect(null);
    setCombo(0);
    setMaxCombo(0);
    setScoreXp(0);
    setHits(0);
    setFinished(false);
  };

  // Per-card countdown timer
  useEffect(() => {
    if (!selectedGame || finished || answered || !currentCard) return;
    if (timeLeft <= 0) {
      handleRevealAnswer(null, false);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGame, finished, answered, timeLeft, currentCard]);

  const handleRevealAnswer = (choice: number | boolean | null, correct: boolean) => {
    if (answered || !currentCard) return;
    setAnswered(true);
    setSelectedOption(choice);
    setIsLastCorrect(correct);

    if (correct) {
      const nextCombo = combo + 1;
      const multiplier = Math.min(4, 1 + Math.floor((nextCombo - 1) / 2));
      const xpGain = 6 * multiplier;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setHits((h) => h + 1);
      setScoreXp((x) => x + xpGain);
      onRecordArcadeResult(currentCard, true, xpGain);
    } else {
      setCombo(0);
      onRecordArcadeResult(currentCard, false, 0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      setFinished(true);
      onCompleteArcadeRound(selectedGame ?? 'blank-blitz', maxCombo);
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setAnswered(false);
    setSelectedOption(null);
    setIsLastCorrect(null);
    setTimeLeft(getRoundDuration(deck[nextIdx]));
  };

  const exitToHub = () => {
    if (onExitCustomDeck) {
      onExitCustomDeck();
      return;
    }
    setSelectedGame(null);
    setFinished(false);
  };

  // ==================== HUB ====================
  if (!selectedGame) {
    return (
      <div className="space-y-6 animate-fade-in">
        <section className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-[#19152B] via-[#101624] to-[#0B1120] p-6">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-950/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
            <Gamepad2 className="h-3 w-3" />
            Mode 3 — 2-Year Memory Recall Arcade
          </div>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Rapid-Fire Formula & Trap Games
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
            Three high-dopamine 2–3 minute drills to wake up dormant Class 11 & 12 memory. Every missed card auto-routes to your{' '}
            <strong className="text-rose-300">Leak-Stopper Revive Vault</strong>.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {(['All', 'Physics', 'Chemistry', 'Mathematics'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSubjectFilter(s)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  subjectFilter === s
                    ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                    : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {/* Mini-Game 1 */}
          <button
            onClick={() => startGame('blank-blitz')}
            className="group rounded-2xl border border-slate-800 bg-[#101624] p-6 text-left hover:border-cyan-500/50 hover:bg-[#121D31] transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                  <Zap className="h-5 w-5" />
                </div>
                <span className="font-mono text-[11px] font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                  15s / card
                </span>
              </div>
              <h2 className="mt-4 text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                Formula Blank Blitz
              </h2>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Critical variable, sign, exponent, or organic reagent blanked out. 4 plausible trap options + combo XP multiplier.
              </p>
              <div className="mt-3 text-[11px] text-slate-500">
                {BLANK_BLITZ_CARDS.length} curated cards across PCM
              </div>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400">
              Play 10-Card Blitz <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          {/* Mini-Game 2 */}
          <button
            onClick={() => startGame('trigger-sniper')}
            className="group rounded-2xl border border-slate-800 bg-[#101624] p-6 text-left hover:border-amber-500/50 hover:bg-[#191B28] transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
                  <Crosshair className="h-5 w-5" />
                </div>
                <span className="font-mono text-[11px] font-bold text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  10s / card
                </span>
              </div>
              <h2 className="mt-4 text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                Trigger Sniper
              </h2>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Read a 1-sentence JEE problem setup — NO numbers to solve! Just fire at the exact right formula or concept card.
              </p>
              <div className="mt-3 text-[11px] text-slate-500">
                {TRIGGER_SNIPER_CARDS.length} pattern-recognition scenarios
              </div>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-amber-400">
              Start Trigger Sniper <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          {/* Mini-Game 3 */}
          <button
            onClick={() => startGame('trap-detector')}
            className="group rounded-2xl border border-slate-800 bg-[#101624] p-6 text-left hover:border-rose-500/50 hover:bg-[#1C1524] transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <span className="font-mono text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/30 px-2 py-0.5 rounded-full">
                  True / Lie
                </span>
              </div>
              <h2 className="mt-4 text-lg font-bold text-white group-hover:text-rose-300 transition-colors">
                NTA Trap Detector
              </h2>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Rapid-fire cards testing NCERT Inorganic/Organic exceptions, Physics edge cases, and Maths domain traps.
              </p>
              <div className="mt-3 text-[11px] text-slate-500">
                {TRAP_DETECTOR_CARDS.length} verified exception cards
              </div>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-rose-400">
              Detect Traps <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </section>
      </div>
    );
  }

  // ==================== ROUND SUMMARY ====================
  if (finished) {
    const pct = Math.round((hits / Math.max(1, deck.length)) * 100);
    return (
      <div className="mx-auto max-w-xl animate-fade-in">
        <div className="rounded-2xl border border-violet-500/35 bg-[#101624] p-7 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg">
            <Trophy className="h-7 w-7" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-violet-300">
              {customDeckTitle ?? 'Arcade Round Complete'}
            </div>
            <h2 className="mt-1 text-3xl font-extrabold text-white">
              {hits} / {deck.length} Locked In
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Missed cards were automatically added to your Revive Vault for tomorrow’s flush.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="font-mono text-xl font-bold text-emerald-300">{pct}%</div>
              <div className="text-[11px] text-slate-400">Recall Rate</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="font-mono text-xl font-bold text-orange-300">{maxCombo}x</div>
              <div className="text-[11px] text-slate-400">Max Combo</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="font-mono text-xl font-bold text-cyan-300">+{scoreXp}</div>
              <div className="text-[11px] text-slate-400">XP Earned</div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {!customDeck && (
              <button
                onClick={() => startGame(selectedGame)}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
            )}
            <button
              onClick={exitToHub}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              {customDeck ? 'Back to Vault' : 'Arcade Hub'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentCard) return null;

  const totalDur = getRoundDuration(currentCard);
  const timerPct = Math.max(0, Math.min(100, (timeLeft / totalDur) * 100));
  const multiplier = Math.min(4, 1 + Math.floor(combo / 2));

  return (
    <div className="mx-auto max-w-3xl space-y-4 animate-fade-in">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#101624] px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={exitToHub}
            className="text-xs font-semibold text-slate-400 hover:text-slate-100 cursor-pointer"
          >
            ← Exit
          </button>
          <span className="font-mono text-xs font-bold text-slate-200">
            Card {index + 1} / {deck.length}
          </span>
          <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
            {currentCard.subject}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {combo > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-orange-500/40 bg-orange-950/35 px-2.5 py-1 font-mono text-xs font-bold text-orange-300">
              <Flame className="h-3.5 w-3.5" />
              {combo} streak ({multiplier}x)
            </span>
          )}
          <span className="rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
            +{scoreXp} XP
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
              timeLeft <= 4
                ? 'border-rose-500/50 bg-rose-950/50 text-rose-300'
                : 'border-amber-500/30 bg-amber-950/25 text-amber-300'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Progress Timer Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full transition-all duration-1000 linear ${
            timeLeft <= 4 ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-400 to-violet-400'
          }`}
          style={{ width: `${answered ? 100 : timerPct}%` }}
        />
      </div>

      {/* Game Card */}
      <div
        className={`rounded-2xl border bg-[#101624] p-6 sm:p-8 space-y-6 ${
          answered
            ? isLastCorrect
              ? 'border-emerald-500/45'
              : 'border-rose-500/45 animate-shake'
            : 'border-slate-800'
        }`}
      >
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {currentCard.chapter}
          {currentCard.kind === 'blank' && ` • ${currentCard.title}`}
        </div>

        {/* === BLANK BLITZ === */}
        {currentCard.kind === 'blank' && (
          <>
            <p className="text-sm text-slate-300">
              <MathText text={currentCard.prompt} />
            </p>
            <div className="rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-6 text-center text-lg sm:text-2xl text-cyan-100">
              <PureMath
                latex={answered ? currentCard.fullFormula : currentCard.formulaDisplay}
                display
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {currentCard.options.map((opt, oi) => {
                const isRight = oi === currentCard.correctIndex;
                const isPicked = oi === selectedOption;
                let cls =
                  'border-slate-700 bg-slate-900/70 text-slate-100 hover:border-cyan-400/60';
                if (answered) {
                  if (isRight) cls = 'border-emerald-400 bg-emerald-950/45 text-emerald-100';
                  else if (isPicked) cls = 'border-rose-400 bg-rose-950/45 text-rose-100';
                  else cls = 'border-slate-800 bg-slate-950/40 text-slate-500';
                }
                return (
                  <button
                    key={oi}
                    disabled={answered}
                    onClick={() => handleRevealAnswer(oi, isRight)}
                    className={`rounded-xl border p-4 text-left flex items-center gap-3 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="font-mono text-xs font-bold opacity-75">
                      {OPTION_LETTERS[oi]}.
                    </span>
                    <span className="text-sm font-medium">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* === TRIGGER SNIPER === */}
        {currentCard.kind === 'trigger' && (
          <>
            <div className="rounded-xl border border-amber-500/25 bg-amber-950/15 p-5 text-base sm:text-lg font-medium text-slate-100 leading-relaxed">
              <MathText text={currentCard.scenario} />
            </div>
            <div className="grid gap-3">
              {currentCard.options.map((opt, oi) => {
                const isRight = oi === currentCard.correctIndex;
                const isPicked = oi === selectedOption;
                let cls =
                  'border-slate-700 bg-slate-900/70 text-slate-100 hover:border-amber-400/60';
                if (answered) {
                  if (isRight) cls = 'border-emerald-400 bg-emerald-950/45 text-emerald-100';
                  else if (isPicked) cls = 'border-rose-400 bg-rose-950/45 text-rose-100';
                  else cls = 'border-slate-800 bg-slate-950/40 text-slate-500';
                }
                return (
                  <button
                    key={oi}
                    disabled={answered}
                    onClick={() => handleRevealAnswer(oi, isRight)}
                    className={`rounded-xl border px-4 py-3.5 text-left flex items-start gap-3 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="font-mono text-xs font-bold opacity-75 mt-0.5">
                      {OPTION_LETTERS[oi]}.
                    </span>
                    <span className="text-sm">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* === NTA TRAP DETECTOR === */}
        {currentCard.kind === 'trap' && (
          <>
            <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-6 text-center text-base sm:text-lg font-medium text-slate-100 leading-relaxed">
              <MathText text={currentCard.statement} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                disabled={answered}
                onClick={() => handleRevealAnswer(true, currentCard.isTrue === true)}
                className={`rounded-xl border-2 py-5 font-bold text-sm flex flex-col items-center gap-2 transition-all cursor-pointer disabled:cursor-default ${
                  answered && currentCard.isTrue
                    ? 'border-emerald-400 bg-emerald-950/50 text-emerald-200'
                    : answered && selectedOption === true
                      ? 'border-rose-400 bg-rose-950/50 text-rose-200'
                      : 'border-emerald-500/35 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-950/40'
                }`}
              >
                <ThumbsUp className="h-6 w-6" />
                TRUE
              </button>
              <button
                disabled={answered}
                onClick={() => handleRevealAnswer(false, currentCard.isTrue === false)}
                className={`rounded-xl border-2 py-5 font-bold text-sm flex flex-col items-center gap-2 transition-all cursor-pointer disabled:cursor-default ${
                  answered && !currentCard.isTrue
                    ? 'border-emerald-400 bg-emerald-950/50 text-emerald-200'
                    : answered && selectedOption === false
                      ? 'border-rose-400 bg-rose-950/50 text-rose-200'
                      : 'border-rose-500/35 bg-rose-950/20 text-rose-300 hover:bg-rose-950/40'
                }`}
              >
                <ThumbsDown className="h-6 w-6" />
                LIE (NTA TRAP!)
              </button>
            </div>
          </>
        )}

        {/* Instant Explanation & Next */}
        {answered && (
          <div className="rounded-xl border border-slate-700 bg-slate-950/75 p-4 space-y-3 animate-fade-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed">
                {isLastCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div
                    className={`font-bold ${
                      isLastCorrect ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {isLastCorrect
                      ? 'Nailed it! Memory reinforced.'
                      : selectedOption === null
                        ? 'Time up! Added to Revive Vault.'
                        : 'Trapped! Added to Revive Vault.'}
                  </div>
                  <div className="text-slate-200 mt-1">
                    <MathText text={currentCard.explanation} />
                  </div>
                </div>
              </div>
              <button
                onClick={handleNext}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                {index + 1 >= deck.length ? 'Finish' : 'Next'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
