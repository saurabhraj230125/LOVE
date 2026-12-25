import { PHYSICS_QUESTIONS } from './questionsPhysics';
import { CHEMISTRY_QUESTIONS } from './questionsChemistry';
import { MATHS_QUESTIONS } from './questionsMaths';
import { CHAPTER_LIST } from './syllabus';
import { Question, Subject } from '../types';

export const SEED_QUESTIONS: Question[] = [
  ...PHYSICS_QUESTIONS,
  ...CHEMISTRY_QUESTIONS,
  ...MATHS_QUESTIONS,
];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks up to `count` questions with 75% weight towards High-Weightage Priority Pool chapters.
 */
export function buildMixedSprint(
  allQuestions: Question[],
  subjectFilter: Subject | 'Mixed',
  highWeightageOnly: boolean,
  count = 10
): Question[] {
  const highSet = new Set(
    CHAPTER_LIST.filter((c) => c.highWeightage).map((c) => c.name)
  );

  let pool =
    subjectFilter === 'Mixed'
      ? allQuestions
      : allQuestions.filter((q) => q.subject === subjectFilter);

  const highPool = shuffleArray(
    pool.filter((q) => q.highWeightage || highSet.has(q.chapter))
  );
  const secondaryPool = shuffleArray(
    pool.filter((q) => !q.highWeightage && !highSet.has(q.chapter))
  );

  if (highWeightageOnly || secondaryPool.length === 0) {
    return highPool.slice(0, count);
  }

  // 75% priority pool weight
  const targetHigh = Math.min(highPool.length, Math.round(count * 0.75));
  const pickedHigh = highPool.slice(0, targetHigh);
  const remainingNeeded = count - pickedHigh.length;
  const pickedSec = secondaryPool.slice(0, remainingNeeded);

  const combined = [...pickedHigh, ...pickedSec];
  if (combined.length < count) {
    const usedIds = new Set(combined.map((q) => q.id));
    const extras = shuffleArray(pool.filter((q) => !usedIds.has(q.id)));
    combined.push(...extras.slice(0, count - combined.length));
  }

  return shuffleArray(combined).slice(0, count);
}

/**
 * Builds the focused chapter set for "Best 10" Chapter Sniper.
 */
export function getChapterQuestions(
  allQuestions: Question[],
  chapterName: string
): Question[] {
  const exact = allQuestions.filter(
    (q) => q.chapter.toLowerCase() === chapterName.toLowerCase()
  );
  return exact.slice(0, 10);
}
