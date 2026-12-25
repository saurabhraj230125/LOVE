import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  RotateCcw,
  Swords,
  Sparkles,
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
  Edit3,
  Check,
  X,
  Trash2,
  Upload,
  Clock,
  Tag,
} from 'lucide-react';
import {
  PrintDocumentData,
  Question,
  RootCauseTag,
  SavedTest,
  UserState,
} from '../types';
import { MathText } from './MathText';
import { ExportMenu } from './ExportMenu';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatSavedTestAsMarkdown,
  sanitizeFilename,
  savedEntryToQuestion,
  savedTestToPrintableItems,
} from '../lib/exporters';
import {
  exportUserStateJson,
  formatTime,
  parseImportedStateJson,
} from '../lib/storage';

interface SavedTestsTabProps {
  userState: UserState;
  onRenameTest: (testId: string, newTitle: string) => void;
  onDeleteTest: (testId: string) => void;
  onUpdateEntryMeta: (
    testId: string,
    question: Question,
    updates: { mistakeTag?: RootCauseTag; personalNote?: string }
  ) => void;
  onReattemptTest: (questions: Question[], label: string, mode: SavedTest['mode']) => void;
  onTriggerPrint: (doc: PrintDocumentData) => void;
  onImportState: (state: UserState) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const MISTAKE_TAGS: RootCauseTag[] = [
  'Forgot Formula',
  'Concept Trap',
  'Silly Calc / Sign',
  'Misread Question',
];

export const SavedTestsTab: React.FC<SavedTestsTabProps> = ({
  userState,
  onRenameTest,
  onDeleteTest,
  onUpdateEntryMeta,
  onReattemptTest,
  onTriggerPrint,
  onImportState,
}) => {
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [entryFilter, setEntryFilter] = useState<'all' | 'wrong' | 'skipped' | 'correct'>('all');
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedTest = useMemo(
    () => userState.savedTests.find((t) => t.testId === selectedTestId) ?? null,
    [userState.savedTests, selectedTestId]
  );

  const handleBackupJson = () => {
    downloadTextFile(
      `jee-recallforge-2027-backup-${new Date().toISOString().slice(0, 10)}.json`,
      exportUserStateJson(userState),
      'application/json'
    );
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedStateJson(String(reader.result ?? ''));
      if (!parsed) {
        setImportNotice('Invalid backup JSON file.');
        return;
      }
      onImportState(parsed);
      setImportNotice('Backup restored successfully!');
      setTimeout(() => setImportNotice(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ==================== FULL TEST REVIEW SCREEN ====================
  if (selectedTest) {
    const wrongEntries = selectedTest.entries.filter((e) => e.status === 'wrong');
    const filteredEntries = selectedTest.entries.filter((e) =>
      entryFilter === 'all' ? true : e.status === entryFilter
    );

    return (
      <div className="space-y-5 animate-fade-in">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#121D33] to-[#0C1220] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 flex-1 min-w-[240px]">
              <button
                onClick={() => {
                  setSelectedTestId(null);
                  setEditingTitle(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Saved Tests
              </button>

              {editingTitle ? (
                <div className="flex items-center gap-2 max-w-lg">
                  <input
                    autoFocus
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        onRenameTest(selectedTest.testId, titleDraft);
                        setEditingTitle(false);
                      }
                      if (e.key === 'Escape') setEditingTitle(false);
                    }}
                    className="flex-1 rounded-lg border border-cyan-500/60 bg-slate-950 px-3 py-1.5 text-sm font-bold text-white focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      onRenameTest(selectedTest.testId, titleDraft);
                      setEditingTitle(false);
                    }}
                    className="rounded-lg bg-emerald-500 p-1.5 text-slate-950 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setEditingTitle(false)}
                    className="rounded-lg bg-slate-800 p-1.5 text-slate-300 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                    {selectedTest.title}
                  </h1>
                  <button
                    onClick={() => {
                      setTitleDraft(selectedTest.title);
                      setEditingTitle(true);
                    }}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-cyan-300 cursor-pointer"
                    title="Rename / Save Test As..."
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>{new Date(selectedTest.timestamp).toLocaleString()}</span>
                {selectedTest.modelUsed && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-950/40 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    Live AI • {selectedTest.modelUsed}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ExportMenu
                onPrintFull={() =>
                  onTriggerPrint({
                    title: selectedTest.title,
                    subtitle: `Score ${selectedTest.stats.score}/${selectedTest.stats.maxScore} (${selectedTest.stats.accuracyPercent}% accuracy) • Full Solutions`,
                    mode: 'full',
                    items: savedTestToPrintableItems(selectedTest),
                  })
                }
                onPrintWorksheet={() =>
                  onTriggerPrint({
                    title: `${selectedTest.title} — Practice Worksheet`,
                    subtitle: `Questions only • Answer Key at bottom`,
                    mode: 'worksheet',
                    items: savedTestToPrintableItems(selectedTest),
                  })
                }
                onDownloadMarkdown={() =>
                  downloadTextFile(
                    `${sanitizeFilename(selectedTest.title)}.md`,
                    formatSavedTestAsMarkdown(selectedTest, true),
                    'text/markdown;charset=utf-8'
                  )
                }
                onCopyMarkdown={() =>
                  copyTextToClipboard(formatSavedTestAsMarkdown(selectedTest, true))
                }
                onDownloadBackupJson={handleBackupJson}
              />
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/25 p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-cyan-300">
                {selectedTest.stats.score}/{selectedTest.stats.maxScore}
              </div>
              <div className="text-[10px] text-slate-400">Score</div>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-emerald-300">
                {selectedTest.stats.accuracyPercent}%
              </div>
              <div className="text-[10px] text-slate-400">Accuracy</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-emerald-400">
                {selectedTest.stats.correctCount}
              </div>
              <div className="text-[10px] text-slate-400">Correct</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-rose-400">
                {selectedTest.stats.wrongCount} / {selectedTest.stats.skippedCount}
              </div>
              <div className="text-[10px] text-slate-400">Wrong / Skip</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-center col-span-2 sm:col-span-1">
              <div className="font-mono text-xl font-extrabold text-amber-300">
                {formatTime(selectedTest.stats.totalTimeSec)}
              </div>
              <div className="text-[10px] text-slate-400">Time</div>
            </div>
          </div>

          {/* Re-Attempt Actions */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={() =>
                onReattemptTest(
                  selectedTest.entries.map(savedEntryToQuestion),
                  `Re-Attempt: ${selectedTest.title}`,
                  selectedTest.mode
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Re-Attempt Whole Test
            </button>
            <button
              disabled={wrongEntries.length === 0}
              onClick={() =>
                onReattemptTest(
                  wrongEntries.map(savedEntryToQuestion),
                  `Wrong Only: ${selectedTest.title}`,
                  'mistake-retest'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/35 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/45 disabled:opacity-40 cursor-pointer"
            >
              <Swords className="h-3.5 w-3.5" />
              Re-Attempt Only Wrong ({wrongEntries.length})
            </button>
          </div>
        </section>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `All Questions (${selectedTest.entries.length})` },
              { id: 'wrong', label: `Wrong Only (${selectedTest.stats.wrongCount})` },
              { id: 'skipped', label: `Skipped (${selectedTest.stats.skippedCount})` },
              { id: 'correct', label: `Correct (${selectedTest.stats.correctCount})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setEntryFilter(f.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                entryFilter === f.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Questions Review */}
        <div className="space-y-4">
          {filteredEntries.map((entry, idx) => {
            const border =
              entry.status === 'correct'
                ? 'border-emerald-500/30'
                : entry.status === 'wrong'
                  ? 'border-rose-500/35'
                  : 'border-slate-700';
            const noteVal =
              noteDrafts[entry.id] !== undefined
                ? noteDrafts[entry.id]
                : entry.personalNote ?? '';

            return (
              <article
                key={entry.id + idx}
                className={`rounded-2xl border ${border} bg-[#101624] p-5 space-y-3.5`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold bg-slate-800 px-2 py-0.5 rounded text-slate-200">
                      Q{selectedTest.entries.indexOf(entry) + 1}
                    </span>
                    <span className="font-semibold text-slate-200">
                      {entry.subject} • {entry.chapter}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {formatTime(entry.timeSpentSec)}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                      entry.status === 'correct'
                        ? 'border-emerald-500/30 bg-emerald-950/50 text-emerald-300'
                        : entry.status === 'wrong'
                          ? 'border-rose-500/30 bg-rose-950/50 text-rose-300'
                          : 'border-slate-700 bg-slate-800 text-slate-300'
                    }`}
                  >
                    {entry.status === 'correct' && <CheckCircle2 className="h-3 w-3" />}
                    {entry.status === 'wrong' && <XCircle className="h-3 w-3" />}
                    {entry.status === 'skipped' && <MinusCircle className="h-3 w-3" />}
                    {entry.status === 'correct' ? 'Correct (+4)' : entry.status === 'wrong' ? 'Wrong (−1)' : 'Skipped (0)'}
                  </span>
                </div>

                <div className="text-sm text-slate-100 leading-relaxed">
                  <MathText text={entry.questionText} />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {entry.options.map((opt, oi) => {
                    const isAns = oi === entry.correctIndex;
                    const isUser = oi === entry.userSelectedIndex;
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
                        <span className="font-mono font-bold">{LETTERS[oi]}.</span>
                        <span><MathText text={opt} /></span>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1 text-xs">
                  {entry.solutionSteps.map((st, si) => (
                    <div key={si} className="flex gap-2 text-slate-200 leading-relaxed">
                      <span className="font-mono text-cyan-400 font-bold shrink-0">{si + 1}.</span>
                      <span><MathText text={st} /></span>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 md:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-rose-100">
                    <div className="flex items-center gap-1 font-bold text-rose-300 mb-1">
                      <AlertTriangle className="h-3.5 w-3.5" /> The NTA Trap
                    </div>
                    <MathText text={entry.ntaTrap} />
                  </div>
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-cyan-100">
                    <div className="flex items-center gap-1 font-bold text-cyan-300 mb-1">
                      <Sparkles className="h-3.5 w-3.5" /> 2-Second Shortcut
                    </div>
                    <MathText text={entry.shortcut} />
                  </div>
                </div>

                {entry.status !== 'correct' && (
                  <div className="border-t border-slate-800 pt-3 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 mr-1">
                        <Tag className="h-3 w-3" /> Root-Cause:
                      </span>
                      {MISTAKE_TAGS.map((tag) => (
                        <button
                          key={tag}
                          onClick={() =>
                            onUpdateEntryMeta(
                              selectedTest.testId,
                              savedEntryToQuestion(entry),
                              { mistakeTag: tag }
                            )
                          }
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                            entry.mistakeTag === tag
                              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [entry.id]: e.target.value }))
                        }
                        onBlur={() =>
                          onUpdateEntryMeta(
                            selectedTest.testId,
                            savedEntryToQuestion(entry),
                            { personalNote: noteVal.trim() }
                          )
                        }
                        placeholder="Add 1-line personal reminder note…"
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== ARCHIVE LIST ====================
  return (
    <div className="space-y-5 animate-fade-in">
      <section className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#101C31] via-[#101624] to-[#0B1120] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-950/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Archive className="h-3 w-3" />
              Permanent Test Archive
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Saved Tests ({userState.savedTests.length})
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-2xl">
              Every completed test is permanently frozen with its full questions, options, solutions, NTA traps, and your exact picks. Review, re-attempt, or export to PDF anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleBackupJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-950/35 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/45 cursor-pointer"
            >
              Download Full Backup (.json)
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" /> Import Backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>
        {importNotice && (
          <div className="mt-3 text-xs font-semibold text-emerald-300">{importNotice}</div>
        )}
      </section>

      {userState.savedTests.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#101624] p-12 text-center space-y-2">
          <Archive className="h-10 w-10 text-slate-600 mx-auto" />
          <div className="text-base font-bold text-slate-200">No saved tests yet</div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Finish any Mixed 10 Sprint or Chapter Sniper test — it auto-saves here permanently the moment you click Submit.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {userState.savedTests.map((test) => {
            const total = Math.max(1, test.entries.length);
            const greenPct = (test.stats.correctCount / total) * 100;
            const redPct = (test.stats.wrongCount / total) * 100;
            const grayPct = (test.stats.skippedCount / total) * 100;

            return (
              <div
                key={test.testId}
                className="group rounded-2xl border border-slate-800 bg-[#101624] p-4 sm:p-5 hover:border-cyan-500/45 transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    onClick={() => {
                      setSelectedTestId(test.testId);
                      setEntryFilter('all');
                    }}
                    className="flex-1 min-w-[220px] text-left cursor-pointer space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                        {test.title}
                      </h2>
                      {test.modelUsed && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-950/35 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                          {test.modelUsed}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span>{new Date(test.timestamp).toLocaleString()}</span>
                      <span>• {test.mode.replace('-', ' ')}</span>
                      <span>• ⏱ {formatTime(test.stats.totalTimeSec)}</span>
                    </div>

                    {/* Mini stacked bar: Green Correct / Red Wrong / Gray Skipped */}
                    <div className="mt-2 flex h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-800">
                      <div className="bg-emerald-400" style={{ width: `${greenPct}%` }} />
                      <div className="bg-rose-500" style={{ width: `${redPct}%` }} />
                      <div className="bg-slate-600" style={{ width: `${grayPct}%` }} />
                    </div>
                  </button>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-mono text-lg font-extrabold text-cyan-300">
                        {test.stats.score}
                        <span className="text-xs text-slate-500 font-semibold">
                          /{test.stats.maxScore}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-300">
                        {test.stats.accuracyPercent}% acc
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <ExportMenu
                        compact
                        label="Save As"
                        onPrintFull={() =>
                          onTriggerPrint({
                            title: test.title,
                            subtitle: `Score ${test.stats.score}/${test.stats.maxScore} (${test.stats.accuracyPercent}%)`,
                            mode: 'full',
                            items: savedTestToPrintableItems(test),
                          })
                        }
                        onPrintWorksheet={() =>
                          onTriggerPrint({
                            title: `${test.title} — Worksheet`,
                            subtitle: `Questions only • Answer Key at bottom`,
                            mode: 'worksheet',
                            items: savedTestToPrintableItems(test),
                          })
                        }
                        onDownloadMarkdown={() =>
                          downloadTextFile(
                            `${sanitizeFilename(test.title)}.md`,
                            formatSavedTestAsMarkdown(test, true),
                            'text/markdown;charset=utf-8'
                          )
                        }
                        onCopyMarkdown={() =>
                          copyTextToClipboard(formatSavedTestAsMarkdown(test, true))
                        }
                        onDownloadBackupJson={handleBackupJson}
                      />
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${test.title}" from Saved Tests?`)) {
                            onDeleteTest(test.testId);
                          }
                        }}
                        className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-500 hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
                        title="Delete Saved Test"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
