import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  Trash2,
  Swords,
  Sparkles,
  Tag,
  Upload,
  Bookmark,
  Check,
  X,
} from 'lucide-react';
import {
  MistakeLedgerItem,
  PrintDocumentData,
  Question,
  RootCauseTag,
  Subject,
  UserState,
} from '../types';
import { MathText } from './MathText';
import { ExportMenu } from './ExportMenu';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatMistakesAsMarkdown,
  mistakeToQuestion,
  mistakesToPrintableItems,
  sanitizeFilename,
} from '../lib/exporters';
import { exportUserStateJson, parseImportedStateJson } from '../lib/storage';

interface WrongQuestionsTabProps {
  userState: UserState;
  onToggleFixed: (mistakeId: string) => void;
  onUpdateMistakeMeta: (
    mistakeId: string,
    updates: { mistakeTag?: RootCauseTag; personalNote?: string }
  ) => void;
  onDeleteMistake: (mistakeId: string) => void;
  onStartRetest: (questions: Question[], label: string) => void;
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

export const WrongQuestionsTab: React.FC<WrongQuestionsTabProps> = ({
  userState,
  onToggleFixed,
  onUpdateMistakeMeta,
  onDeleteMistake,
  onStartRetest,
  onTriggerPrint,
  onImportState,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'All' | Subject>('All');
  const [chapterFilter, setChapterFilter] = useState<string>('All');
  const [tagFilter, setTagFilter] = useState<'All' | RootCauseTag>('All');
  const [statusFilter, setStatusFilter] = useState<'Unresolved' | 'Fixed' | 'All'>('Unresolved');
  const [includeExtras, setIncludeExtras] = useState(true); // skipped / bookmarked
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const ledger = userState.mistakeLedger;

  const availableChapters = useMemo(() => {
    const set = new Set<string>();
    for (const m of ledger) {
      if (subjectFilter === 'All' || m.subject === subjectFilter) {
        set.add(m.chapter);
      }
    }
    return Array.from(set).sort();
  }, [ledger, subjectFilter]);

  const filtered = useMemo(() => {
    return ledger.filter((m) => {
      if (!includeExtras && m.reason !== 'wrong') return false;
      if (subjectFilter !== 'All' && m.subject !== subjectFilter) return false;
      if (chapterFilter !== 'All' && m.chapter !== chapterFilter) return false;
      if (tagFilter !== 'All' && m.mistakeTag !== tagFilter) return false;
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      return true;
    });
  }, [ledger, includeExtras, subjectFilter, chapterFilter, tagFilter, statusFilter]);

  const unresolvedInView = useMemo(
    () => filtered.filter((m) => m.status === 'Unresolved'),
    [filtered]
  );

  const totalUnresolved = useMemo(
    () => ledger.filter((m) => m.status === 'Unresolved').length,
    [ledger]
  );
  const totalFixed = ledger.length - totalUnresolved;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleStartEditNote = (item: MistakeLedgerItem) => {
    setEditingNoteId(item.mistakeId);
    setNoteDraft(item.personalNote ?? '');
  };

  const handleSaveNote = (mistakeId: string) => {
    onUpdateMistakeMeta(mistakeId, { personalNote: noteDraft.trim() });
    setEditingNoteId(null);
  };

  const handleRetest = () => {
    const pool = unresolvedInView.length > 0 ? unresolvedInView : filtered;
    if (pool.length === 0) return;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const qs = shuffled.map(mistakeToQuestion);
    onStartRetest(qs, `Mistake Re-Test (${qs.length} Qs)`);
  };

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

  const exportTitle = `Wrong Questions (${statusFilter}${subjectFilter !== 'All' ? ` • ${subjectFilter}` : ''})`;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Banner */}
      <section className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-[#231420] via-[#121625] to-[#0B1120] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-950/50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
              <AlertTriangle className="h-3 w-3" />
              Separate Wrong Questions Vault
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Wrong Questions Ledger
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-2xl">
              Every wrong question from every test is permanently captured here (deduplicated). Solutions stay hidden until you click so your brain practices active recall before peeking!
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-lg border border-rose-500/35 bg-rose-950/40 px-2.5 py-1 font-mono font-bold text-rose-200">
                {totalUnresolved} Unresolved
              </span>
              <span className="rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-1 font-mono font-bold text-emerald-300">
                {totalFixed} Fixed ✓
              </span>
              <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-300">
                {ledger.length} Total Logged
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRetest}
              disabled={unresolvedInView.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-rose-500/20 hover:brightness-110 disabled:opacity-40 transition-all cursor-pointer"
            >
              <Swords className="h-4 w-4" />
              Re-Test My Unresolved Mistakes ({unresolvedInView.length})
            </button>

            <ExportMenu
              onPrintFull={() =>
                onTriggerPrint({
                  title: exportTitle,
                  subtitle: `${filtered.length} questions with solutions, NTA traps & personal notes`,
                  mode: 'full',
                  items: mistakesToPrintableItems(filtered),
                })
              }
              onPrintWorksheet={() =>
                onTriggerPrint({
                  title: `${exportTitle} — Practice Worksheet`,
                  subtitle: `Solve fresh on rough paper, then verify with the Answer Key at the bottom`,
                  mode: 'worksheet',
                  items: mistakesToPrintableItems(filtered),
                })
              }
              onDownloadMarkdown={() =>
                downloadTextFile(
                  `${sanitizeFilename(exportTitle)}.md`,
                  formatMistakesAsMarkdown(filtered, exportTitle),
                  'text/markdown;charset=utf-8'
                )
              }
              onCopyMarkdown={() =>
                copyTextToClipboard(formatMistakesAsMarkdown(filtered, exportTitle))
              }
              onDownloadBackupJson={handleBackupJson}
            />

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              title="Import Backup (.json)"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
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

      {/* Filter Bar */}
      <section className="rounded-2xl border border-slate-800 bg-[#101624] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['Unresolved', 'Fixed', 'All'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st === 'Unresolved' ? 'Unresolved Only' : st}
            </button>
          ))}

          <span className="hidden sm:inline text-slate-700 mx-1">|</span>

          {(['All', 'Physics', 'Chemistry', 'Mathematics'] as const).map((subj) => (
            <button
              key={subj}
              onClick={() => {
                setSubjectFilter(subj);
                setChapterFilter('All');
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                subjectFilter === subj
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {subj === 'Mathematics' ? 'Maths' : subj}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="All">All Chapters ({availableChapters.length})</option>
            {availableChapters.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>

          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value as 'All' | RootCauseTag)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="All">All Root-Cause Tags</option>
            {MISTAKE_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer ml-auto">
            <input
              type="checkbox"
              checked={includeExtras}
              onChange={(e) => setIncludeExtras(e.target.checked)}
              className="rounded border-slate-600 accent-cyan-400"
            />
            Include Skipped & Bookmarked
          </label>
        </div>
      </section>

      {/* Cards List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#101624] p-12 text-center space-y-2">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
          <div className="text-base font-bold text-slate-100">
            {ledger.length === 0
              ? 'No wrong questions logged yet!'
              : 'No mistakes match your current filters.'}
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Complete a sprint in Mixed 10 or Chapter Sniper — every wrong question automatically saves here with your exact wrong pick highlighted.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const expanded = !!expandedIds[item.mistakeId];
            const isEditing = editingNoteId === item.mistakeId;
            const isFixed = item.status === 'Fixed';

            return (
              <article
                key={item.mistakeId}
                className={`rounded-2xl border p-5 space-y-4 transition-all ${
                  isFixed
                    ? 'border-emerald-500/30 bg-[#0E1719]'
                    : 'border-rose-500/30 bg-[#101624]'
                }`}
              >
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isFixed
                          ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                          : 'border-rose-500/40 bg-rose-950/50 text-rose-300'
                      }`}
                    >
                      {isFixed ? 'Fixed ✓' : 'Unresolved'}
                    </span>
                    <span className="text-xs font-bold text-slate-200">
                      {item.subject} • {item.chapter}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      Bloom’s L{item.bloomLevel}
                    </span>
                    {item.reason === 'bookmarked' && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                        <Bookmark className="h-2.5 w-2.5" /> Bookmarked
                      </span>
                    )}
                    {item.reason === 'skipped' && (
                      <span className="rounded-md border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        Skipped
                      </span>
                    )}
                    {item.timesFailed > 0 && (
                      <span className="rounded-md border border-rose-500/30 bg-rose-950/35 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                        Failed {item.timesFailed}×
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 truncate max-w-[260px]" title={item.sourceTestTitle}>
                    From: {item.sourceTestTitle}
                  </span>
                </div>

                {/* Question */}
                <div className="text-sm sm:text-[15px] leading-relaxed text-slate-100">
                  <MathText text={item.questionText} />
                </div>

                {/* Options highlighting wrong pick vs correct */}
                <div className="grid gap-2 sm:grid-cols-2">
                  {item.options.map((opt, oi) => {
                    const isWrongPick = oi === item.userWrongChoiceIndex && item.reason === 'wrong';
                    const isCorrect = expanded && oi === item.correctIndex;
                    return (
                      <div
                        key={oi}
                        className={`rounded-xl border px-3 py-2 text-xs flex items-start gap-2 ${
                          isCorrect
                            ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-100'
                            : isWrongPick
                              ? 'border-rose-500/60 bg-rose-950/40 text-rose-100'
                              : 'border-slate-800 bg-slate-900/50 text-slate-300'
                        }`}
                      >
                        <span className="font-mono font-bold shrink-0">{LETTERS[oi]}.</span>
                        <span className="flex-1">
                          <MathText text={opt} />
                        </span>
                        {isWrongPick && (
                          <span className="shrink-0 text-[10px] font-bold text-rose-300 uppercase">
                            Your Pick
                          </span>
                        )}
                        {isCorrect && (
                          <span className="shrink-0 text-[10px] font-bold text-emerald-300 uppercase">
                            Correct
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Tag + Personal Note */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3.5 py-2.5 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                      <Tag className="h-3 w-3" /> Tag:
                    </span>
                    {MISTAKE_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() =>
                          onUpdateMistakeMeta(item.mistakeId, { mistakeTag: tag })
                        }
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                          item.mistakeTag === tag
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        autoFocus
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveNote(item.mistakeId);
                          if (e.key === 'Escape') setEditingNoteId(null);
                        }}
                        placeholder="e.g., Always convert cm to m first!"
                        className="flex-1 rounded-lg border border-cyan-500/50 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 focus:outline-none"
                      />
                      <button
                        onClick={() => handleSaveNote(item.mistakeId)}
                        className="rounded-lg bg-emerald-500 p-1.5 text-slate-950 hover:bg-emerald-400 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingNoteId(null)}
                        className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-300 flex items-center justify-between gap-2">
                      <span>
                        <strong className="text-slate-400">Note:</strong>{' '}
                        {item.personalNote ? (
                          <span className="italic text-amber-100">{item.personalNote}</span>
                        ) : (
                          <span className="text-slate-600">No reminder note yet.</span>
                        )}
                      </span>
                    </div>
                  )}
                </div>

                {/* Collapsible Solution & NTA Trap */}
                {expanded && (
                  <div className="space-y-3 border-t border-slate-800 pt-3 animate-fade-in">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1.5 text-xs">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                        Correct Answer: {LETTERS[item.correctIndex]}
                      </div>
                      {item.solutionSteps.map((st, si) => (
                        <div key={si} className="flex gap-2 text-slate-200 leading-relaxed">
                          <span className="font-mono text-cyan-400 font-bold shrink-0">
                            {si + 1}.
                          </span>
                          <span>
                            <MathText text={st} />
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="grid gap-3 md:grid-cols-2 text-xs">
                      <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-rose-100">
                        <div className="flex items-center gap-1 font-bold text-rose-300 mb-1">
                          <AlertTriangle className="h-3.5 w-3.5" /> The NTA Trap
                        </div>
                        <MathText text={item.ntaTrap} />
                      </div>
                      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-cyan-100">
                        <div className="flex items-center gap-1 font-bold text-cyan-300 mb-1">
                          <Sparkles className="h-3.5 w-3.5" /> 2-Second Shortcut
                        </div>
                        <MathText text={item.shortcut} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => toggleExpand(item.mistakeId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-slate-800 cursor-pointer"
                  >
                    {expanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" /> Hide Solution & Trap
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" /> Show Solution & NTA Trap
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onToggleFixed(item.mistakeId)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        isFixed
                          ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                          : 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300 hover:bg-emerald-900/50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isFixed ? 'Re-Open' : 'Mark as Fixed ✓'}
                    </button>
                    <button
                      onClick={() => handleStartEditNote(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit Note
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Delete this question from your Mistake Ledger?')) {
                          onDeleteMistake(item.mistakeId);
                        }
                      }}
                      className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-500 hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
                      title="Delete Mistake"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
