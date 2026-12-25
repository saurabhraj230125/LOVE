import React from 'react';
import { PrintDocumentData } from '../types';
import { MathText } from './MathText';

interface PrintableSheetProps {
  data: PrintDocumentData | null;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PrintableSheet: React.FC<PrintableSheetProps> = ({ data }) => {
  if (!data) return null;

  const isWorksheet = data.mode === 'worksheet';

  return (
    <div id="printable-sheet" className="print-only p-4 text-gray-900 bg-white font-sans">
      {/* Header */}
      <div className="border-b-2 border-gray-900 pb-3 mb-5 flex items-end justify-between gap-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
            JEE RecallForge 2027 • {isWorksheet ? 'Practice Worksheet' : 'Revision Sheet & NTA Traps'}
          </div>
          <h1 className="text-xl font-extrabold text-gray-950 mt-0.5">{data.title}</h1>
          <p className="text-xs text-gray-600 mt-0.5">{data.subtitle}</p>
        </div>
        <div className="text-right text-[10px] text-gray-500 shrink-0">
          <div>Printed: {new Date().toLocaleDateString()}</div>
          <div>{data.items.length} Questions • +4 / −1</div>
        </div>
      </div>

      {/* Question Cards */}
      <div className="space-y-4">
        {data.items.map((item, idx) => (
          <div
            key={idx}
            className="print-question-card border border-gray-300 rounded-lg p-3.5 bg-white"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5 border-b border-gray-200 pb-1">
              <div className="font-bold text-gray-900">
                Q{idx + 1}. {item.subject} — {item.chapter}{' '}
                <span className="font-normal text-gray-500">(L{item.bloomLevel})</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-gray-600">
                {item.timesFailed ? <span>Failed {item.timesFailed}×</span> : null}
                {item.mistakeTag && !isWorksheet ? (
                  <span className="px-1.5 py-0.5 border border-gray-400 rounded font-semibold">
                    {item.mistakeTag}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="text-[13px] leading-relaxed text-gray-950 mb-2">
              <MathText text={item.questionText} />
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12px] mb-2">
              {item.options.map((opt, oi) => {
                const isCorrect = !isWorksheet && oi === item.correctIndex;
                const isWrong =
                  !isWorksheet &&
                  item.status === 'wrong' &&
                  item.userSelectedIndex === oi;
                return (
                  <div
                    key={oi}
                    className={`rounded px-2 py-1 border ${
                      isCorrect
                        ? 'border-green-700 bg-green-50 font-semibold'
                        : isWrong
                          ? 'border-red-700 bg-red-50 line-through'
                          : 'border-gray-200'
                    }`}
                  >
                    <span className="font-bold mr-1">{LETTERS[oi]}.</span>
                    <MathText text={opt} />
                    {isCorrect && <span className="ml-1 font-bold text-green-800">✓</span>}
                    {isWrong && <span className="ml-1 font-bold text-red-800">✗</span>}
                  </div>
                );
              })}
            </div>

            {!isWorksheet && (
              <div className="mt-2 pt-2 border-t border-dashed border-gray-300 space-y-1.5 text-[11.5px] text-gray-800">
                <div>
                  <strong className="text-gray-950">Answer: {LETTERS[item.correctIndex]}</strong>
                  {item.personalNote && (
                    <span className="ml-3 italic text-gray-700">
                      • My Note: {item.personalNote}
                    </span>
                  )}
                </div>
                <div className="space-y-0.5">
                  <strong className="text-gray-950">Solution:</strong>
                  {item.solutionSteps.map((step, si) => (
                    <div key={si} className="pl-2">
                      {si + 1}. <MathText text={step} />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="rounded border border-red-300 bg-red-50/70 px-2 py-1 text-[10.5px]">
                    <strong>NTA Trap:</strong> <MathText text={item.ntaTrap} />
                  </div>
                  <div className="rounded border border-blue-300 bg-blue-50/70 px-2 py-1 text-[10.5px]">
                    <strong>2s Shortcut:</strong> <MathText text={item.shortcut} />
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Answer Key for Worksheet Mode */}
      {isWorksheet && (
        <div className="print-question-card mt-6 border-t-2 border-gray-900 pt-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2">
            Answer Key
          </h2>
          <div className="grid grid-cols-5 gap-1.5 text-[11px] font-mono">
            {data.items.map((item, idx) => (
              <div
                key={idx}
                className="border border-gray-300 rounded px-2 py-1 text-center"
              >
                Q{idx + 1}: <strong>{LETTERS[item.correctIndex]}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
