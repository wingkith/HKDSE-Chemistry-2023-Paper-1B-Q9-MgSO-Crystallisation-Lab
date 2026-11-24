import React from 'react';
import { CheckCircle2, Lock, PenLine } from 'lucide-react';
import { DSE_QUESTION, RUBRIC_POINTS } from '../data/dseContent';
import { BilingualTerm } from './BilingualTerm';

interface DseRubricDeckProps {
  earnedMarks: boolean[]; // length 4 for Marks 1..4
  showZh: boolean;
  onGoToWriting: () => void;
}

export const DseRubricDeck: React.FC<DseRubricDeckProps> = ({
  earnedMarks,
  showZh,
  onGoToWriting,
}) => {
  const earnedCount = earnedMarks.filter(Boolean).length;

  return (
    <aside
      aria-label="Live HKDSE 2023 Q9 Marking Scheme Deck"
      className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col divide-y divide-[#E2E8F0]"
    >
      {/* Header Summary */}
      <div className="p-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <span>{DSE_QUESTION.paper}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">5 Marks</span>
          </div>
          <h2 className="text-base font-semibold text-[#0F172A] mt-1">
            Official Marking Scheme Progress
            {showZh && <span className="block text-xs font-normal text-[#64748B] mt-0.5">DSE 2023 Q9 評分準則即時對照</span>}
          </h2>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xl font-semibold font-mono tabular-nums text-[#0284C7]">
            {earnedCount} / 4
          </div>
          <div className="text-[11px] text-[#64748B]">+ 1 Comm. Mark</div>
        </div>
      </div>

      {/* Balanced Chemical Equation Reference */}
      <div className="px-5 py-3 bg-[#F8FAFC]">
        <div className="text-xs text-[#64748B]">Reaction Equation</div>
        <div className="text-xs font-mono text-[#0F172A] mt-0.5 font-medium">
          {DSE_QUESTION.equation}
        </div>
      </div>

      {/* 4 Chemical Knowledge Criteria */}
      <div className="divide-y divide-[#E2E8F0]">
        {RUBRIC_POINTS.map((point, idx) => {
          const isEarned = earnedMarks[idx];
          return (
            <div key={point.id} className="p-4 transition-colors">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-[#334155]">
                  Mark {point.id} · {point.stageTitleEn}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    isEarned ? 'text-[#059669]' : 'text-[#94A3B8]'
                  }`}
                >
                  {isEarned ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>EARNED</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>LOCKED</span>
                    </>
                  )}
                </span>
              </div>

              {isEarned ? (
                <div className="space-y-2">
                  {point.officialLines.map((line, lIdx) => (
                    <p key={lIdx} className="text-sm leading-relaxed text-[#0F172A]">
                      {line.prefix}
                      {line.keywords.map((kw, kIdx) => (
                        <React.Fragment key={kw.text}>
                          {kIdx > 0 && ' / '}
                          <BilingualTerm en={kw.text} zh={kw.zh} showZh={showZh} underline />
                        </React.Fragment>
                      ))}
                      {line.middle}
                      {line.keywords2?.map((kw, kIdx) => (
                        <React.Fragment key={kw.text}>
                          {kIdx > 0 && ' / '}
                          <BilingualTerm en={kw.text} zh={kw.zh} showZh={showZh} underline />
                        </React.Fragment>
                      ))}
                      {line.suffix}
                    </p>
                  ))}
                  {point.alternativeNote && (
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {point.alternativeNote}
                    </p>
                  )}
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {showZh ? point.whyItMattersZh : point.whyItMattersEn}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  Complete Stage {point.id} in the lab workbench to unlock the official DSE phrasing.
                  {showZh && `（完成第 ${point.id} 階段實驗後解鎖評分準則。）`}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Communication Mark CTA */}
      <div className="p-4 bg-[#F8FAFC] flex items-center justify-between gap-3">
        <div className="text-xs text-[#475569]">
          <span className="font-semibold text-[#0F172A]">Mark 5 · Communication Mark (1)</span>
          <span className="block mt-0.5">
            {earnedCount === 4
              ? 'All lab steps mastered—practice writing your 5-mark prose!'
              : 'Complete all 4 lab steps, then test your exam prose.'}
          </span>
        </div>
        <button
          type="button"
          onClick={onGoToWriting}
          className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0F172A] text-white hover:bg-[#1E293B] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <PenLine className="w-3.5 h-3.5" />
          <span>Practice 5-Mark Writing</span>
        </button>
      </div>
    </aside>
  );
};
