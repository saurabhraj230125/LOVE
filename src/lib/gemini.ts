import {
  getBlacklistPromptBlock,
  HIGH_WEIGHTAGE_CHAPTERS,
  violatesDeletedSyllabus,
} from '../data/syllabus';
import {
  BloomLevel,
  DiscoveredGeminiModel,
  Question,
  Subject,
} from '../types';

export const DEFAULT_GEMINI_MODEL = 'gemini-helium';

export const FALLBACK_MODEL_ORDER = [
  'gemini-helium',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.6-flash',
] as const;

export const RETRY_DELAY_MS = 1500;
const RETRYABLE_STATUS_CODES = new Set([503, 429, 404]);

interface GeminiQuestionRaw {
  scratchpadCalculation?: string;
  question: string;
  subject: Subject;
  chapter: string;
  bloomLevel: BloomLevel;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint1Concept: string;
  hint2Formula: string;
  solutionSteps: string[];
  ntaTrap: string;
  shortcut: string;
}

interface GeminiListModelRaw {
  name?: string;
  displayName?: string;
  supportedGenerationMethods?: string[];
}

export interface GenerateOptions {
  apiKey: string;
  model?: string;
  availableModels?: DiscoveredGeminiModel[];
  subject: Subject | 'Mixed';
  chapter?: string;
  count: number; // Batched at 5 questions per API request
  highWeightageOnly?: boolean;
  avoidTopics?: string[]; // Used for Batch 2 so it avoids duplicating Batch 1
}

export interface ModelAttemptFailure {
  model: string;
  status: number | 'NETWORK';
  message: string;
}

export class GeminiGenerationError extends Error {
  attempts: ModelAttemptFailure[];
  constructor(message: string, attempts: ModelAttemptFailure[] = []) {
    super(message);
    this.name = 'GeminiGenerationError';
    this.attempts = attempts;
  }
}

export function stripModelsPrefix(nameOrId: string): string {
  return nameOrId.replace(/^models\//i, '').trim();
}

function getFullModelName(nameOrId: string): string {
  return `models/${stripModelsPrefix(nameOrId)}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function supportsThinkingLevel(modelId: string): boolean {
  const lower = modelId.toLowerCase();
  return lower.includes('gemini-helium') || lower.includes('gemini-4-hydrogen');
}

const EXCLUDED_MODEL_REGEX =
  /\b(embedding|imagen|veo|tts|audio)\b|embed|imagen|veo|-tts|-audio|audio-only/i;

function isUsableTextModel(m: GeminiListModelRaw): boolean {
  if (!m.name) return false;
  if (
    !Array.isArray(m.supportedGenerationMethods) ||
    !m.supportedGenerationMethods.includes('generateContent')
  ) {
    return false;
  }
  const haystack = `${m.name} ${m.displayName ?? ''}`;
  return !EXCLUDED_MODEL_REGEX.test(haystack);
}

function getFallbackOrderRank(id: string): number {
  const clean = stripModelsPrefix(id).toLowerCase();
  const exactIdx = (FALLBACK_MODEL_ORDER as readonly string[]).indexOf(clean);
  if (exactIdx !== -1) return exactIdx;
  if (clean.includes('helium')) return 10;
  if (clean.includes('flash-lite')) return 11;
  if (clean.includes('hydrogen')) return 12;
  if (clean.includes('flash')) return 13;
  if (clean.includes('lite')) return 14;
  return 20;
}

export function pickBestGeminiModel(
  models: DiscoveredGeminiModel[]
): DiscoveredGeminiModel | null {
  if (models.length === 0) return null;
  const sorted = [...models].sort(
    (a, b) => getFallbackOrderRank(a.id) - getFallbackOrderRank(b.id)
  );
  return sorted[0] ?? null;
}

// Strict Gemini structured output schema so LaTeX backslashes are safely JSON-escaped
const QUESTION_ARRAY_RESPONSE_SCHEMA = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      scratchpadCalculation: {
        type: 'STRING',
        description:
          'Complete exact step-by-step numerical/algebraic derivation performed BEFORE assigning options and correctIndex.',
      },
      question: {
        type: 'STRING',
        description:
          'JEE Main 2027 L3/L4 question text using inline KaTeX math wrapped in single dollar signs ($...$).',
      },
      subject: {
        type: 'STRING',
        enum: ['Physics', 'Chemistry', 'Mathematics'],
      },
      chapter: {
        type: 'STRING',
      },
      bloomLevel: {
        type: 'INTEGER',
        description: '3 for Apply or 4 for Analyze.',
      },
      options: {
        type: 'ARRAY',
        items: { type: 'STRING' },
        minItems: 4,
        maxItems: 4,
      },
      correctIndex: {
        type: 'INTEGER',
        description: 'Zero-based index (0, 1, 2, or 3) matching the derived answer.',
      },
      hint1Concept: {
        type: 'STRING',
        description: 'Chapter and core concept trigger without giving away the formula.',
      },
      hint2Formula: {
        type: 'STRING',
        description: 'Formula skeleton in $LaTeX$ without substituting values.',
      },
      solutionSteps: {
        type: 'ARRAY',
        items: { type: 'STRING' },
      },
      ntaTrap: {
        type: 'STRING',
        description: 'The #1 mistake average students make on this question.',
      },
      shortcut: {
        type: 'STRING',
        description: '2-second mental shortcut or sanity check.',
      },
    },
    required: [
      'scratchpadCalculation',
      'question',
      'subject',
      'chapter',
      'bloomLevel',
      'options',
      'correctIndex',
      'hint1Concept',
      'hint2Formula',
      'solutionSteps',
      'ntaTrap',
      'shortcut',
    ],
  },
};

export async function fetchAvailableGeminiModels(
  apiKey: string
): Promise<DiscoveredGeminiModel[]> {
  const sanitizedKey = apiKey.trim();
  if (!sanitizedKey) {
    throw new Error('Please enter a valid Gemini API key.');
  }

  const collected: GeminiListModelRaw[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 5; page++) {
    const url = pageToken
      ? `https://generativelanguage.googleapis.com/v1beta/models?pageToken=${encodeURIComponent(
          pageToken
        )}`
      : 'https://generativelanguage.googleapis.com/v1beta/models';

    const res = await fetch(url, {
      method: 'GET',
      headers: { 'x-goog-api-key': sanitizedKey },
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `Failed to fetch models (HTTP ${res.status}): ${errText.slice(0, 200)}`
      );
    }

    const data = await res.json();
    if (Array.isArray(data?.models)) {
      collected.push(...data.models);
    }

    if (typeof data?.nextPageToken === 'string' && data.nextPageToken) {
      pageToken = data.nextPageToken;
    } else {
      break;
    }
  }

  const seen = new Set<string>();
  const filtered: DiscoveredGeminiModel[] = [];

  for (const raw of collected) {
    if (!isUsableTextModel(raw)) continue;
    const id = stripModelsPrefix(raw.name!);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    filtered.push({
      id,
      name: getFullModelName(raw.name!),
      displayName: raw.displayName?.trim() || id,
    });
  }

  filtered.sort((a, b) => getFallbackOrderRank(a.id) - getFallbackOrderRank(b.id));
  return filtered;
}

/**
 * Builds strict fallback queue starting from the user's selected model (if not deprecated 3.8-flash),
 * followed strictly by ["gemini-helium", "gemini-3.5-flash-lite", "gemini-4-hydrogen", "gemini-3.6-flash"].
 */
function buildStrictFallbackQueue(preferredModel?: string): string[] {
  const queue: string[] = [];
  const pushUnique = (raw?: string) => {
    const id = raw ? stripModelsPrefix(raw) : '';
    if (!id || id === 'gemini-3.8-flash') return;
    if (!queue.includes(id)) queue.push(id);
  };

  pushUnique(preferredModel);
  for (const m of FALLBACK_MODEL_ORDER) {
    pushUnique(m);
  }
  return queue;
}

function parseErrorSnippet(raw: string): string {
  try {
    const json = JSON.parse(raw);
    const msg = json?.error?.message;
    if (typeof msg === 'string' && msg.trim()) return msg.trim().slice(0, 200);
  } catch {
    // plain text fallback
  }
  return raw.replace(/\s+/g, ' ').trim().slice(0, 200) || 'Empty error body';
}

async function callGenerateWithStrictFallback(
  apiKey: string,
  preferredModel: string | undefined,
  baseBody: Record<string, unknown>,
  useStructuredSchema: boolean
): Promise<{
  data: Record<string, unknown>;
  usedModelId: string;
  fallbackFrom?: string;
  attempts: ModelAttemptFailure[];
}> {
  const sanitizedKey = apiKey.trim();
  const queue = buildStrictFallbackQueue(preferredModel);
  const attempts: ModelAttemptFailure[] = [];

  for (let i = 0; i < queue.length; i++) {
    const modelId = queue[i];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelId
    )}:generateContent`;

    // Clean Gemini Helium / Gemini 3+ payload — NO legacy sampling fields!
    const generationConfig: Record<string, unknown> = {};
    if (useStructuredSchema) {
      generationConfig.responseMimeType = 'application/json';
      generationConfig.responseSchema = QUESTION_ARRAY_RESPONSE_SCHEMA;
    }
    if (supportsThinkingLevel(modelId)) {
      generationConfig.thinkingConfig = { thinkingLevel: 'medium' };
    }

    const payload: Record<string, unknown> = { ...baseBody };
    if (Object.keys(generationConfig).length > 0) {
      payload.generationConfig = generationConfig;
    }

    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': sanitizedKey,
        },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      attempts.push({
        model: modelId,
        status: 'NETWORK',
        message: e instanceof Error ? e.message : 'Network request failed',
      });
      if (i + 1 < queue.length) {
        await sleep(RETRY_DELAY_MS);
        continue;
      }
      break;
    }

    if (res.ok) {
      const data = await res.json();
      return {
        data,
        usedModelId: modelId,
        fallbackFrom: i > 0 ? queue[0] : undefined,
        attempts,
      };
    }

    const errText = await res.text();
    const snippet = parseErrorSnippet(errText);
    attempts.push({ model: modelId, status: res.status, message: snippet });

    if (RETRYABLE_STATUS_CODES.has(res.status) && i + 1 < queue.length) {
      await sleep(RETRY_DELAY_MS);
      continue;
    }

    // If a non-retryable 400 occurred (e.g. model rejected thinkingConfig/schema), still stop cleanly with real error
    break;
  }

  const summary = attempts
    .map((a) => `${a.model} [${a.status}]: ${a.message}`)
    .join(' | ');
  throw new GeminiGenerationError(
    `All Gemini models failed. ${summary}`,
    attempts
  );
}

export async function testGeminiConnection(
  apiKey: string,
  preferredModel?: string
): Promise<{
  ok: boolean;
  message: string;
  usedModel?: DiscoveredGeminiModel;
  models?: DiscoveredGeminiModel[];
}> {
  const sanitizedKey = apiKey.trim();
  if (!sanitizedKey) {
    return { ok: false, message: 'Please enter a valid Gemini API key.' };
  }

  let models: DiscoveredGeminiModel[] = [];
  try {
    models = await fetchAvailableGeminiModels(sanitizedKey);
  } catch {
    // Continue testing the strict fallback order even if ListModels is blocked
  }

  try {
    const { usedModelId, fallbackFrom } = await callGenerateWithStrictFallback(
      sanitizedKey,
      preferredModel,
      {
        contents: [{ parts: [{ text: 'Reply with exact word: READY' }] }],
      },
      false
    );

    const matched = models.find((m) => m.id === usedModelId) ?? {
      id: usedModelId,
      name: getFullModelName(usedModelId),
      displayName: usedModelId,
    };

    const msg = fallbackFrom
      ? `Primary ${fallbackFrom} failed (404/429/503); connected via fallback ${usedModelId}!`
      : `Connected cleanly to ${usedModelId}!`;

    return { ok: true, message: msg, usedModel: matched, models };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Unknown connection error.',
      models,
    };
  }
}

export async function generateJeeQuestions(
  opts: GenerateOptions
): Promise<{
  questions: Question[];
  rejectedCount: number;
  usedModelId: string;
  discoveredModels: DiscoveredGeminiModel[];
}> {
  const sanitizedKey = opts.apiKey.trim();
  if (!sanitizedKey) {
    throw new GeminiGenerationError(
      'Gemini API key is missing. Open API / Backup Settings to add your key.'
    );
  }

  // Enforce fast batches of at most 5 questions per request
  const count = Math.min(5, Math.max(1, opts.count));

  const targetChapters = opts.chapter
    ? [opts.chapter]
    : HIGH_WEIGHTAGE_CHAPTERS.filter((c) =>
        opts.subject === 'Mixed' ? true : c.subject === opts.subject
      ).map((c) => `${c.name} (${c.subject})`);

  const systemInstruction = `You are a Senior JEE Main 2027 Paper-Setter, Cognitive Psychologist, and NTA Exam Strategist.
Generate ONLY realistic JEE Main Session 1 (Jan 2027) Bloom's Taxonomy Level 3 (Apply) and Level 4 (Analyze) multiple-choice questions with 4 options.

STRICT RULES:
1. NO Level 1 rote recall ("What is the SI unit of X?").
2. NO Level 5-6 brutal multi-page JEE Advanced derivations.
3. Every question MUST test realistic JEE Main L3/L4 skills: applying 2 linked concepts, sign-convention traps, graph/statement interpretation, limiting-case checks, or formula selection from a word problem.
4. CRITICAL MATH ACCURACY: Inside EVERY item, fill "scratchpadCalculation" FIRST with the complete, exact numerical/algebraic derivation, verify the result, and THEN construct "options" and "correctIndex" (0, 1, 2, or 3) so options[correctIndex] matches the exact derived answer. Distractors MUST represent real student mistakes (wrong sign, factor of 2 error, unit mismatch, swapped formula).
5. Use clean KaTeX math wrapped in single dollar signs ($...$) for inline math/chemistry (e.g., $\\Delta G^\\circ$, $\\ce{KMnO4}$, $\\frac{1}{2}$). Never emit raw unescaped LaTeX outside $...$.

${getBlacklistPromptBlock()}`;

  const avoidBlock =
    opts.avoidTopics && opts.avoidTopics.length > 0
      ? `\nDO NOT repeat or closely paraphrase any of these already-generated questions:\n- ${opts.avoidTopics
          .slice(0, 8)
          .map((t) => t.slice(0, 90))
          .join('\n- ')}\n`
      : '';

  const prompt = `Generate exactly ${count} fresh JEE Main 2027 realistic L3/L4 MCQ questions.
Subject focus: ${opts.subject}
${
  opts.chapter
    ? `Specific chapter: ${opts.chapter} (pick ${count} distinct recurring JEE Main archetypes!)`
    : `Pick varied chapters from this allowed high-weightage pool:\n${targetChapters
        .slice(0, 18)
        .join(', ')}`
}${avoidBlock}`;

  const { data, usedModelId } = await callGenerateWithStrictFallback(
    sanitizedKey,
    opts.model,
    {
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ parts: [{ text: prompt }] }],
    },
    true
  );

  // Extract text from candidates (skipping thought parts if Gemini returns them separately)
  const parts = (
    (data?.candidates as Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>)?.[0]
      ?.content?.parts ?? []
  );
  const rawText = parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();

  if (!rawText) {
    throw new GeminiGenerationError(
      `Gemini (${usedModelId}) returned an empty response.`
    );
  }

  let parsed: GeminiQuestionRaw[];
  try {
    const obj = JSON.parse(rawText);
    parsed = Array.isArray(obj) ? obj : obj.questions ?? [];
  } catch (e) {
    throw new GeminiGenerationError(
      `Gemini (${usedModelId}) returned invalid JSON: ${
        e instanceof Error ? e.message : 'parse error'
      }`
    );
  }

  const accepted: Question[] = [];
  let rejectedCount = 0;
  const stamp = Date.now();

  parsed.forEach((item, idx) => {
    if (
      !item ||
      typeof item.question !== 'string' ||
      !Array.isArray(item.options) ||
      item.options.length !== 4 ||
      typeof item.correctIndex !== 'number'
    ) {
      rejectedCount++;
      return;
    }

    const combinedText = `${item.chapter} ${item.question} ${item.hint1Concept} ${item.hint2Formula} ${item.options.join(' ')}`;
    if (violatesDeletedSyllabus(combinedText)) {
      rejectedCount++;
      return;
    }

    const subj: Subject =
      item.subject === 'Physics' ||
      item.subject === 'Chemistry' ||
      item.subject === 'Mathematics'
        ? item.subject
        : opts.subject === 'Mixed'
          ? 'Physics'
          : opts.subject;

    accepted.push({
      id: `gem-${stamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      subject: subj,
      chapter: opts.chapter || item.chapter || 'Mixed High-ROI',
      bloomLevel: item.bloomLevel === 4 ? 4 : 3,
      question: item.question,
      options: [
        String(item.options[0]),
        String(item.options[1]),
        String(item.options[2]),
        String(item.options[3]),
      ],
      correctIndex: (item.correctIndex >= 0 && item.correctIndex <= 3
        ? item.correctIndex
        : 0) as 0 | 1 | 2 | 3,
      hint1Concept:
        item.hint1Concept ||
        'Identify the governing conservation or equilibrium relation.',
      hint2Formula:
        item.hint2Formula ||
        'Write the standard formula before substituting values.',
      solutionSteps:
        Array.isArray(item.solutionSteps) && item.solutionSteps.length > 0
          ? item.solutionSteps.map(String)
          : [
              item.scratchpadCalculation ||
                'Evaluate step-by-step and verify units.',
            ],
      ntaTrap:
        item.ntaTrap || 'Watch sign conventions and unit conversions carefully.',
      shortcut:
        item.shortcut ||
        'Check limiting cases or dimensions to eliminate wrong choices.',
      source: 'gemini',
      modelUsed: usedModelId,
      highWeightage: true,
    });
  });

  if (accepted.length === 0) {
    throw new GeminiGenerationError(
      rejectedCount > 0
        ? `Gemini (${usedModelId}) returned ${rejectedCount} items, all rejected by the 2027 deleted-syllabus guard or schema check. Please retry.`
        : `Gemini (${usedModelId}) returned 0 valid questions.`
    );
  }

  return {
    questions: accepted,
    rejectedCount,
    usedModelId,
    discoveredModels: opts.availableModels ?? [],
  };
}
