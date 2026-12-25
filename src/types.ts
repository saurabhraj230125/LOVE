export type Subject = 'Physics' | 'Chemistry' | 'Mathematics';

export type BloomLevel = 3 | 4;

export type RootCauseTag =
  | 'Forgot Formula'
  | 'Concept Trap'
  | 'Silly Calc / Sign'
  | 'Misread Question';

export type AppView =
  | 'dashboard'
  | 'mixed-sprint'
  | 'chapter-sniper'
  | 'formula-arcade'
  | 'wrong-bank'
  | 'saved-tests'
  | 'revive-vault';

export type ArcadeGameType = 'blank-blitz' | 'trigger-sniper' | 'trap-detector';

export type SRStage = 0 | 1 | 2 | 3; // 0: Due Now, 1: +1 Day, 2: +3 Days, 3: Mastered

export interface Question {
  id: string;
  subject: Subject;
  chapter: string;
  bloomLevel: BloomLevel;
  question: string; // Supports inline $...$ and display $$...$$ KaTeX
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint1Concept: string;
  hint2Formula: string;
  solutionSteps: string[];
  ntaTrap: string;
  shortcut: string;
  archetype?: string; // Used in Best 10 Chapter Sniper
  source?: 'seed' | 'gemini';
  modelUsed?: string;
  highWeightage?: boolean;
}

export interface FormulaBlankCard {
  id: string;
  kind: 'blank';
  subject: Subject;
  chapter: string;
  title: string;
  prompt: string; // e.g., "Standard Gibbs Free Energy relation:"
  formulaDisplay: string; // KaTeX with \underline{\;?\;} or \boxed{?}
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  fullFormula: string;
  explanation: string;
}

export interface TriggerSniperCard {
  id: string;
  kind: 'trigger';
  subject: Subject;
  chapter: string;
  scenario: string; // 1-sentence JEE problem setup
  options: [string, string, string, string]; // Formula/concept cards
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface TrapDetectorCard {
  id: string;
  kind: 'trap';
  subject: Subject;
  chapter: string;
  statement: string;
  isTrue: boolean;
  explanation: string; // Instant 1-line explanation
}

export type ArcadeCard = FormulaBlankCard | TriggerSniperCard | TrapDetectorCard;

export interface AttemptRecord {
  questionId: string;
  selectedIndex: number | null; // null = skipped
  isCorrect: boolean;
  timeSpentSec: number;
  hintsUsed: 0 | 1 | 2;
  rootCause?: RootCauseTag;
  timestamp: number;
}

export interface SavedTestEntry {
  id: string;
  questionText: string;
  subject: Subject;
  chapter: string;
  bloomLevel: BloomLevel;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  userSelectedIndex: number | null;
  status: 'correct' | 'wrong' | 'skipped';
  timeSpentSec: number;
  hintsUsed: 0 | 1 | 2;
  hint1Concept: string;
  hint2Formula: string;
  solutionSteps: string[];
  ntaTrap: string;
  shortcut: string;
  mistakeTag?: RootCauseTag;
  personalNote?: string;
  archetype?: string;
  source?: 'seed' | 'gemini';
  modelUsed?: string;
  highWeightage?: boolean;
}

export interface SavedTest {
  testId: string;
  title: string;
  timestamp: number;
  mode: 'mixed-sprint' | 'chapter-sniper' | 'revive-vault' | 'mistake-retest';
  subjectFilter?: Subject | 'Mixed';
  chapter?: string;
  modelUsed?: string;
  stats: {
    score: number;
    maxScore: number;
    correctCount: number;
    wrongCount: number;
    skippedCount: number;
    accuracyPercent: number;
    totalTimeSec: number;
  };
  entries: SavedTestEntry[];
}

export interface MistakeLedgerItem {
  mistakeId: string;
  normalizedKey: string; // Deduplication key from normalized question text
  sourceTestId: string;
  sourceTestTitle: string;
  dateAdded: number;
  questionText: string;
  subject: Subject;
  chapter: string;
  bloomLevel: BloomLevel;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  userWrongChoiceIndex: number | null; // null if skipped or bookmarked
  hint1Concept: string;
  hint2Formula: string;
  solutionSteps: string[];
  ntaTrap: string;
  shortcut: string;
  mistakeTag?: RootCauseTag;
  personalNote?: string;
  timesFailed: number;
  status: 'Unresolved' | 'Fixed';
  reason: 'wrong' | 'skipped' | 'bookmarked';
  lastReviewedAt?: number;
  modelUsed?: string;
}

export interface PrintableQuestionItem {
  subject: Subject;
  chapter: string;
  bloomLevel: BloomLevel;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  userSelectedIndex?: number | null;
  status?: 'correct' | 'wrong' | 'skipped';
  solutionSteps: string[];
  ntaTrap: string;
  shortcut: string;
  mistakeTag?: RootCauseTag;
  personalNote?: string;
  timesFailed?: number;
}

export interface PrintDocumentData {
  title: string;
  subtitle: string;
  mode: 'full' | 'worksheet';
  items: PrintableQuestionItem[];
}

export interface TestSessionResult {
  id: string;
  mode: 'mixed-sprint' | 'chapter-sniper' | 'revive-vault' | 'mistake-retest';
  label: string;
  subjectFilter?: Subject | 'Mixed';
  chapter?: string;
  modelUsed?: string;
  questions: Question[];
  attempts: AttemptRecord[];
  score: number; // +4 / -1 / 0
  maxScore: number;
  accuracy: number;
  totalTimeSec: number;
  timestamp: number;
}

export interface ChapterStats {
  chapter: string;
  subject: Subject;
  attempts: number;
  correct: number;
  accuracy: number; // 0-100
  lastPracticed: number;
}

export interface ReviveItem {
  id: string; // questionId or cardId
  itemType: 'question' | 'arcade';
  subject: Subject;
  chapter: string;
  stage: SRStage;
  dueAt: number;
  reasons: ('wrong' | 'slow' | 'missed-formula' | 'tagged')[];
  rootCause?: RootCauseTag;
  addedAt: number;
  lastReviewedAt?: number;
  // Snapshot so custom Gemini items always persist in vault
  questionSnapshot?: Question;
  arcadeSnapshot?: ArcadeCard;
}

export interface DailyProgress {
  dateKey: string; // YYYY-MM-DD
  mixedSprintsCompleted: number;
  formulaBlitzCompleted: number;
  questionsSolved: number;
  xpEarned: number;
}

export interface DiscoveredGeminiModel {
  id: string; // Model ID without "models/" prefix
  name: string; // Full API resource name, e.g. "models/..."
  displayName: string;
}

export interface UserState {
  xp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  bestCombo: number;
  totalQuestionsSolved: number;
  totalCorrect: number;
  totalSessions: number;
  chapterStats: Record<string, ChapterStats>;
  reviveVault: Record<string, ReviveItem>;
  customQuestions: Question[];
  dailyProgress: DailyProgress;
  sessionHistory: TestSessionResult[];
  savedTests: SavedTest[];
  mistakeLedger: MistakeLedgerItem[];
  geminiApiKey: string;
  geminiModel: string;
  liveAiMode?: boolean;
  availableGeminiModels?: DiscoveredGeminiModel[];
}

export interface ChapterMeta {
  name: string;
  subject: Subject;
  highWeightage: boolean;
  classLevel: 11 | 12;
  roiNote: string;
}

export type ReadinessBucket = 'Untouched' | 'Shaky' | 'Battle-Ready' | 'Locked';

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
  color: string;
  badge: string;
}
