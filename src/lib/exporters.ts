import {
  MistakeLedgerItem,
  PrintableQuestionItem,
  Question,
  SavedTest,
  SavedTestEntry,
} from '../types';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function savedEntryToQuestion(entry: SavedTestEntry): Question {
  return {
    id: entry.id,
    subject: entry.subject,
    chapter: entry.chapter,
    bloomLevel: entry.bloomLevel,
    question: entry.questionText,
    options: entry.options,
    correctIndex: entry.correctIndex,
    hint1Concept: entry.hint1Concept,
    hint2Formula: entry.hint2Formula,
    solutionSteps: entry.solutionSteps,
    ntaTrap: entry.ntaTrap,
    shortcut: entry.shortcut,
    archetype: entry.archetype,
    source: entry.source,
    modelUsed: entry.modelUsed,
    highWeightage: entry.highWeightage,
  };
}

export function mistakeToQuestion(item: MistakeLedgerItem): Question {
  return {
    id: item.mistakeId,
    subject: item.subject,
    chapter: item.chapter,
    bloomLevel: item.bloomLevel,
    question: item.questionText,
    options: item.options,
    correctIndex: item.correctIndex,
    hint1Concept: item.hint1Concept,
    hint2Formula: item.hint2Formula,
    solutionSteps: item.solutionSteps,
    ntaTrap: item.ntaTrap,
    shortcut: item.shortcut,
    source: item.modelUsed ? 'gemini' : 'seed',
    modelUsed: item.modelUsed,
    highWeightage: true,
  };
}

export function savedTestToPrintableItems(test: SavedTest): PrintableQuestionItem[] {
  return test.entries.map((e) => ({
    subject: e.subject,
    chapter: e.chapter,
    bloomLevel: e.bloomLevel,
    questionText: e.questionText,
    options: e.options,
    correctIndex: e.correctIndex,
    userSelectedIndex: e.userSelectedIndex,
    status: e.status,
    solutionSteps: e.solutionSteps,
    ntaTrap: e.ntaTrap,
    shortcut: e.shortcut,
    mistakeTag: e.mistakeTag,
    personalNote: e.personalNote,
  }));
}

export function mistakesToPrintableItems(items: MistakeLedgerItem[]): PrintableQuestionItem[] {
  return items.map((m) => ({
    subject: m.subject,
    chapter: m.chapter,
    bloomLevel: m.bloomLevel,
    questionText: m.questionText,
    options: m.options,
    correctIndex: m.correctIndex,
    userSelectedIndex: m.userWrongChoiceIndex,
    status: m.reason === 'wrong' ? 'wrong' : m.reason === 'skipped' ? 'skipped' : undefined,
    solutionSteps: m.solutionSteps,
    ntaTrap: m.ntaTrap,
    shortcut: m.shortcut,
    mistakeTag: m.mistakeTag,
    personalNote: m.personalNote,
    timesFailed: m.timesFailed,
  }));
}

export function formatSavedTestAsMarkdown(
  test: SavedTest,
  includeSolutions = true
): string {
  const dateStr = new Date(test.timestamp).toLocaleString();
  const lines: string[] = [
    `# ${test.title}`,
    '',
    `- **Date:** ${dateStr}`,
    `- **Score:** ${test.stats.score} / ${test.stats.maxScore} (+4 / -1)`,
    `- **Accuracy:** ${test.stats.accuracyPercent}% (${test.stats.correctCount} Correct, ${test.stats.wrongCount} Wrong, ${test.stats.skippedCount} Skipped)`,
    ...(test.modelUsed ? [`- **Model:** ${test.modelUsed}`] : []),
    '',
    '---',
    '',
  ];

  test.entries.forEach((entry, idx) => {
    lines.push(
      `### Q${idx + 1}. [${entry.subject} — ${entry.chapter}] *(Bloom's L${entry.bloomLevel})*`
    );
    lines.push('');
    lines.push(entry.questionText);
    lines.push('');
    entry.options.forEach((opt, oi) => {
      const marker =
        includeSolutions && oi === entry.correctIndex
          ? ' ✅'
          : includeSolutions &&
              entry.userSelectedIndex === oi &&
              entry.status === 'wrong'
            ? ' ❌ *(Your Pick)*'
            : '';
      lines.push(`- **${LETTERS[oi]}.** ${opt}${marker}`);
    });
    lines.push('');

    if (includeSolutions) {
      lines.push(`**Correct Answer:** ${LETTERS[entry.correctIndex]}`);
      if (entry.mistakeTag) lines.push(`**Root-Cause Tag:** \`${entry.mistakeTag}\``);
      if (entry.personalNote) lines.push(`**My Note:** *${entry.personalNote}*`);
      lines.push('');
      lines.push('**Solution Steps:**');
      entry.solutionSteps.forEach((st, si) => {
        lines.push(`${si + 1}. ${st}`);
      });
      lines.push('');
      lines.push(`> **The NTA Trap:** ${entry.ntaTrap}`);
      lines.push(`> **2-Second Shortcut:** ${entry.shortcut}`);
      lines.push('');
    }
    lines.push('---');
    lines.push('');
  });

  if (!includeSolutions) {
    lines.push('## Answer Key');
    lines.push(
      test.entries.map((e, i) => `Q${i + 1}: **${LETTERS[e.correctIndex]}**`).join(' | ')
    );
    lines.push('');
  }

  return lines.join('\n');
}

export function formatMistakesAsMarkdown(
  items: MistakeLedgerItem[],
  heading = 'JEE RecallForge 2027 — Wrong Questions Ledger'
): string {
  const lines: string[] = [
    `# ${heading}`,
    '',
    `- **Exported:** ${new Date().toLocaleString()}`,
    `- **Total Items:** ${items.length}`,
    '',
    '---',
    '',
  ];

  items.forEach((m, idx) => {
    lines.push(
      `### ${idx + 1}. [${m.subject} — ${m.chapter}] *(${m.status} • Failed ${m.timesFailed}×)*`
    );
    lines.push('');
    lines.push(m.questionText);
    lines.push('');
    m.options.forEach((opt, oi) => {
      const marker =
        oi === m.correctIndex
          ? ' ✅ *(Correct)*'
          : oi === m.userWrongChoiceIndex
            ? ' ❌ *(Your Wrong Pick)*'
            : '';
      lines.push(`- **${LETTERS[oi]}.** ${opt}${marker}`);
    });
    lines.push('');
    if (m.mistakeTag) lines.push(`**Mistake Tag:** \`${m.mistakeTag}\``);
    if (m.personalNote) lines.push(`**Personal Note:** *${m.personalNote}*`);
    lines.push('');
    lines.push('**Solution:**');
    m.solutionSteps.forEach((st, si) => {
      lines.push(`${si + 1}. ${st}`);
    });
    lines.push('');
    lines.push(`> **The NTA Trap:** ${m.ntaTrap}`);
    lines.push(`> **2-Second Shortcut:** ${m.shortcut}`);
    lines.push('');
    lines.push('---');
    lines.push('');
  });

  return lines.join('\n');
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'jee-recallforge-export';
}
