import React, { useEffect, useMemo, useState } from 'react';
import {
  AppView,
  ArcadeCard,
  ArcadeGameType,
  DiscoveredGeminiModel,
  PrintDocumentData,
  Question,
  RootCauseTag,
  SavedTest,
  TestSessionResult,
  UserState,
} from './types';
import { SEED_QUESTIONS } from './data/questionsIndex';
import { ALL_ARCADE_CARDS } from './data/arcadeIndex';
import {
  addXp,
  advanceVaultItem,
  createDefaultState,
  enqueueArcadeInVault,
  enqueueQuestionInVault,
  exportUserStateJson,
  loadUserState,
  recordTestSession,
  renameSavedTest,
  saveUserState,
  touchStreak,
  updateSavedEntryMeta,
  upsertMistakeInLedger,
} from './lib/storage';
import { downloadTextFile } from './lib/exporters';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { MixedTestEngine } from './components/MixedTestEngine';
import { ChapterSniper } from './components/ChapterSniper';
import { FormulaArcade } from './components/FormulaArcade';
import { ReviveVault } from './components/ReviveVault';
import { WrongQuestionsTab } from './components/WrongQuestionsTab';
import { SavedTestsTab } from './components/SavedTestsTab';
import { SettingsModal } from './components/SettingsModal';
import { PrintableSheet } from './components/PrintableSheet';

interface QuickRetestState {
  questions: Question[];
  label: string;
  mode: SavedTest['mode'];
  returnView: AppView;
}

export function App() {
  const [userState, setUserState] = useState<UserState>(() => loadUserState());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preselectedChapter, setPreselectedChapter] = useState<string | null>(null);
  const [printDoc, setPrintDoc] = useState<PrintDocumentData | null>(null);
  const [quickRetest, setQuickRetest] = useState<QuickRetestState | null>(null);

  // Auto-persist every state change to localStorage
  useEffect(() => {
    saveUserState(userState);
  }, [userState]);

  const allQuestions = useMemo(
    () => [...userState.customQuestions, ...SEED_QUESTIONS],
    [userState.customQuestions]
  );

  const dueVaultCount = useMemo(() => {
    const now = Date.now();
    return Object.values(userState.reviveVault).filter(
      (item) => item.stage < 3 && item.dueAt <= now
    ).length;
  }, [userState.reviveVault]);

  const unresolvedMistakeCount = useMemo(
    () => userState.mistakeLedger.filter((m) => m.status === 'Unresolved').length,
    [userState.mistakeLedger]
  );

  const handleSaveCustomQuestions = (newQs: Question[]) => {
    setUserState((prev) => ({
      ...prev,
      customQuestions: [...newQs, ...prev.customQuestions].slice(0, 150),
    }));
  };

  const handleSyncGeminiModels = (
    activeModelId: string,
    models: DiscoveredGeminiModel[]
  ) => {
    setUserState((prev) => ({
      ...prev,
      geminiModel: activeModelId || prev.geminiModel,
      availableGeminiModels:
        models.length > 0 ? models : prev.availableGeminiModels ?? [],
    }));
  };

  const handleToggleLiveAiMode = (enabled: boolean) => {
    setUserState((prev) => ({
      ...prev,
      liveAiMode: enabled,
    }));
  };

  const handleCompleteSession = (result: TestSessionResult) => {
    setUserState((prev) => recordTestSession(prev, result));
  };

  const handleTagRootCause = (
    question: Question,
    tag: RootCauseTag,
    testId?: string
  ) => {
    setUserState((prev) => {
      let next: UserState = {
        ...prev,
        reviveVault: enqueueQuestionInVault(prev.reviveVault, question, 'tagged', tag),
      };
      if (testId) {
        next = updateSavedEntryMeta(next, testId, question, { mistakeTag: tag });
      }
      return next;
    });
  };

  const handleSavePersonalNote = (
    testId: string,
    question: Question,
    note: string
  ) => {
    setUserState((prev) =>
      updateSavedEntryMeta(prev, testId, question, { personalNote: note })
    );
  };

  const handleRenameSavedTest = (testId: string, newTitle: string) => {
    setUserState((prev) => renameSavedTest(prev, testId, newTitle));
  };

  const handleDeleteSavedTest = (testId: string) => {
    setUserState((prev) => ({
      ...prev,
      savedTests: prev.savedTests.filter((t) => t.testId !== testId),
    }));
  };

  const handleBookmarkQuestion = (
    question: Question,
    testId: string,
    testTitle: string
  ) => {
    setUserState((prev) => ({
      ...prev,
      mistakeLedger: upsertMistakeInLedger(prev.mistakeLedger, {
        question,
        sourceTestId: testId,
        sourceTestTitle: testTitle,
        userWrongChoiceIndex: null,
        reason: 'bookmarked',
      }),
    }));
  };

  const handleToggleMistakeFixed = (mistakeId: string) => {
    setUserState((prev) => ({
      ...prev,
      mistakeLedger: prev.mistakeLedger.map((m) =>
        m.mistakeId === mistakeId
          ? {
              ...m,
              status: m.status === 'Fixed' ? 'Unresolved' : 'Fixed',
              lastReviewedAt: Date.now(),
            }
          : m
      ),
    }));
  };

  const handleUpdateMistakeMeta = (
    mistakeId: string,
    updates: { mistakeTag?: RootCauseTag; personalNote?: string }
  ) => {
    setUserState((prev) => ({
      ...prev,
      mistakeLedger: prev.mistakeLedger.map((m) =>
        m.mistakeId === mistakeId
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
      ),
    }));
  };

  const handleDeleteMistake = (mistakeId: string) => {
    setUserState((prev) => ({
      ...prev,
      mistakeLedger: prev.mistakeLedger.filter((m) => m.mistakeId !== mistakeId),
    }));
  };

  const handleRecordArcadeResult = (
    card: ArcadeCard,
    isCorrect: boolean,
    xpEarned: number
  ) => {
    setUserState((prev) => {
      const next = isCorrect ? addXp(prev, xpEarned) : touchStreak(prev);
      const nextVault = isCorrect
        ? prev.reviveVault[card.id]
          ? advanceVaultItem(prev.reviveVault, card.id, true)
          : prev.reviveVault
        : enqueueArcadeInVault(prev.reviveVault, card);
      return {
        ...next,
        reviveVault: nextVault,
      };
    });
  };

  const handleCompleteArcadeRound = (_gameType: ArcadeGameType, bestCombo: number) => {
    setUserState((prev) => {
      const next = addXp(prev, 15);
      return {
        ...next,
        bestCombo: Math.max(next.bestCombo, bestCombo),
        dailyProgress: {
          ...next.dailyProgress,
          formulaBlitzCompleted: next.dailyProgress.formulaBlitzCompleted + 1,
        },
      };
    });
  };

  const handleRemoveVaultItem = (id: string) => {
    setUserState((prev) => {
      const nextVault = { ...prev.reviveVault };
      delete nextVault[id];
      return { ...prev, reviveVault: nextVault };
    });
  };

  const handleLaunchChapterFromRadar = (chapterName: string) => {
    setPreselectedChapter(chapterName);
    setQuickRetest(null);
    setActiveView('chapter-sniper');
  };

  const handleNavigate = (view: AppView) => {
    if (view !== 'chapter-sniper') setPreselectedChapter(null);
    setQuickRetest(null);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadBackupJson = () => {
    downloadTextFile(
      `jee-recallforge-2027-backup-${new Date().toISOString().slice(0, 10)}.json`,
      exportUserStateJson(userState),
      'application/json'
    );
  };

  const handleTriggerPrint = (doc: PrintDocumentData) => {
    setPrintDoc(doc);
    // Allow React + KaTeX to render the hidden print sheet before opening print dialog
    setTimeout(() => {
      window.print();
    }, 180);
  };

  return (
    <>
      <div className="no-print min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col">
        <TopBar
          userState={userState}
          activeView={activeView}
          onNavigate={handleNavigate}
          onOpenSettings={() => setSettingsOpen(true)}
          dueVaultCount={dueVaultCount}
          unresolvedMistakeCount={unresolvedMistakeCount}
          savedTestsCount={userState.savedTests.length}
        />

        <main className="flex-1 mx-auto w-full max-w-7xl px-3 sm:px-6 py-6">
          {quickRetest ? (
            <MixedTestEngine
              allQuestions={allQuestions}
              geminiApiKey={userState.geminiApiKey}
              geminiModel={userState.geminiModel}
              liveAiMode={false}
              availableGeminiModels={userState.availableGeminiModels}
              onSyncGeminiModels={handleSyncGeminiModels}
              onSaveCustomQuestions={handleSaveCustomQuestions}
              onCompleteSession={handleCompleteSession}
              onTagRootCause={handleTagRootCause}
              onSavePersonalNote={handleSavePersonalNote}
              onRenameSavedTest={handleRenameSavedTest}
              onBookmarkQuestion={handleBookmarkQuestion}
              onTriggerPrint={handleTriggerPrint}
              onDownloadBackupJson={handleDownloadBackupJson}
              onOpenSettings={() => setSettingsOpen(true)}
              initialQuestions={quickRetest.questions}
              initialLabel={quickRetest.label}
              initialMode={quickRetest.mode}
              onExit={() => {
                const back = quickRetest.returnView;
                setQuickRetest(null);
                setActiveView(back);
              }}
            />
          ) : (
            <>
              {activeView === 'dashboard' && (
                <Dashboard
                  userState={userState}
                  dueVaultCount={dueVaultCount}
                  totalSeedQuestions={SEED_QUESTIONS.length}
                  totalArcadeCards={ALL_ARCADE_CARDS.length}
                  onNavigate={handleNavigate}
                  onLaunchChapter={handleLaunchChapterFromRadar}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}

              {activeView === 'mixed-sprint' && (
                <MixedTestEngine
                  allQuestions={allQuestions}
                  geminiApiKey={userState.geminiApiKey}
                  geminiModel={userState.geminiModel}
                  liveAiMode={userState.liveAiMode !== false}
                  onToggleLiveAiMode={handleToggleLiveAiMode}
                  availableGeminiModels={userState.availableGeminiModels}
                  onSyncGeminiModels={handleSyncGeminiModels}
                  onSaveCustomQuestions={handleSaveCustomQuestions}
                  onCompleteSession={handleCompleteSession}
                  onTagRootCause={handleTagRootCause}
                  onSavePersonalNote={handleSavePersonalNote}
                  onRenameSavedTest={handleRenameSavedTest}
                  onBookmarkQuestion={handleBookmarkQuestion}
                  onTriggerPrint={handleTriggerPrint}
                  onDownloadBackupJson={handleDownloadBackupJson}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}

              {activeView === 'chapter-sniper' && (
                <ChapterSniper
                  userState={userState}
                  allQuestions={allQuestions}
                  preselectedChapter={preselectedChapter}
                  onClearPreselected={() => setPreselectedChapter(null)}
                  onToggleLiveAiMode={handleToggleLiveAiMode}
                  onSyncGeminiModels={handleSyncGeminiModels}
                  onSaveCustomQuestions={handleSaveCustomQuestions}
                  onCompleteSession={handleCompleteSession}
                  onTagRootCause={handleTagRootCause}
                  onSavePersonalNote={handleSavePersonalNote}
                  onRenameSavedTest={handleRenameSavedTest}
                  onBookmarkQuestion={handleBookmarkQuestion}
                  onTriggerPrint={handleTriggerPrint}
                  onDownloadBackupJson={handleDownloadBackupJson}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}

              {activeView === 'formula-arcade' && (
                <FormulaArcade
                  onRecordArcadeResult={handleRecordArcadeResult}
                  onCompleteArcadeRound={handleCompleteArcadeRound}
                />
              )}

              {activeView === 'wrong-bank' && (
                <WrongQuestionsTab
                  userState={userState}
                  onToggleFixed={handleToggleMistakeFixed}
                  onUpdateMistakeMeta={handleUpdateMistakeMeta}
                  onDeleteMistake={handleDeleteMistake}
                  onStartRetest={(qs, label) =>
                    setQuickRetest({
                      questions: qs,
                      label,
                      mode: 'mistake-retest',
                      returnView: 'wrong-bank',
                    })
                  }
                  onTriggerPrint={handleTriggerPrint}
                  onImportState={(next) => setUserState(next)}
                />
              )}

              {activeView === 'saved-tests' && (
                <SavedTestsTab
                  userState={userState}
                  onRenameTest={handleRenameSavedTest}
                  onDeleteTest={handleDeleteSavedTest}
                  onUpdateEntryMeta={(testId, q, updates) =>
                    setUserState((prev) =>
                      updateSavedEntryMeta(prev, testId, q, updates)
                    )
                  }
                  onReattemptTest={(qs, label, mode) =>
                    setQuickRetest({
                      questions: qs,
                      label,
                      mode,
                      returnView: 'saved-tests',
                    })
                  }
                  onTriggerPrint={handleTriggerPrint}
                  onImportState={(next) => setUserState(next)}
                />
              )}

              {activeView === 'revive-vault' && (
                <ReviveVault
                  userState={userState}
                  allQuestions={allQuestions}
                  onSaveCustomQuestions={handleSaveCustomQuestions}
                  onCompleteSession={handleCompleteSession}
                  onTagRootCause={handleTagRootCause}
                  onRecordArcadeResult={handleRecordArcadeResult}
                  onCompleteArcadeRound={handleCompleteArcadeRound}
                  onRemoveVaultItem={handleRemoveVaultItem}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-slate-800/70 py-4 px-4 text-center text-[11px] text-slate-500">
          JEE RecallForge 2027 • Permanent Test Archive & Wrong Questions Ledger • Deleted NTA syllabus strictly blacklisted • 100% localStorage persistence
        </footer>

        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          userState={userState}
          onUpdateState={setUserState}
          onResetState={() => setUserState(createDefaultState())}
        />
      </div>

      {/* Dedicated Light-Mode Print / PDF Layout */}
      <PrintableSheet data={printDoc} />
    </>
  );
}

export default App;
