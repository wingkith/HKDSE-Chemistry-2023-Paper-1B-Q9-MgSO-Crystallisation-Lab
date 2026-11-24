import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { DSE_QUESTION, MODEL_ANSWER_5_MARKS, TERM_BANK } from '../data/dseContent';
import { DseGradingReport, gradeDseAnswer } from '../utils/dseGrader';

interface WritingTrainerViewProps {
  showZh: boolean;
  draftText: string;
  onChangeDraft: (text: string) => void;
}

export const WritingTrainerView: React.FC<WritingTrainerViewProps> = ({
  showZh,
  draftText,
  onChangeDraft,
}) => {
  const [scaffoldMode, setScaffoldMode] = useState<'assisted' | 'exam'>('assisted');
  const [report, setReport] = useState<DseGradingReport | null>(null);
  const [showModel, setShowModel] = useState(false);

  const wordCount = draftText.trim() ? draftText.trim().split(/\s+/).length : 0;

  const handleInsertSnippet = (snippet: string) => {
    const separator =
      draftText.length === 0 || /[\s\n]$/.test(draftText) ? '' : ' ';
    onChangeDraft(draftText + separator + snippet);
  };

  const handleEvaluate = () => {
    if (!draftText.trim()) return;
    setReport(gradeDseAnswer(draftText));
  };

  const handleClear = () => {
    onChangeDraft('');
    setReport(null);
  };

  const sentenceStarters = [
    'Add excess solid magnesium carbonate to dilute sulphuric acid, then filter the mixture.',
    'Heat the filtrate until it becomes saturated.',
    'Cool the saturated solution slowly at room conditions to obtain the crystals.',
    'Filter the mixture, wash the crystals with a small amount of cool deionized water, and dry them between filter papers.',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Columns: Exam Prompt & Prose Editor */}
      <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
        {/* Question Header */}
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span>{DSE_QUESTION.paper}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">5 Marks (4 Content + 1 Communication)</span>
            </div>

            {/* Scaffold vs Pure Exam Toggle */}
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
              <button
                type="button"
                onClick={() => setScaffoldMode('assisted')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  scaffoldMode === 'assisted'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Term Assisted
              </button>
              <button
                type="button"
                onClick={() => setScaffoldMode('exam')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  scaffoldMode === 'exam'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Exam Mode
              </button>
            </div>
          </div>

          <h1 className="text-lg font-semibold text-[#0F172A] mt-3 leading-snug text-balance">
            {DSE_QUESTION.promptEn}
          </h1>
          {showZh && (
            <p className="text-sm text-[#475569] mt-2 leading-relaxed">
              {DSE_QUESTION.promptZh}
            </p>
          )}
        </div>

        {/* Optional Bilingual Term Helper */}
        {scaffoldMode === 'assisted' && (
          <div className="px-6 py-4 bg-[#F8FAFC] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#334155]">
                Click to Insert Key DSE Terms
                {showZh && '（點擊插入關鍵評分詞彙）'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TERM_BANK.slice(0, 8).map((term) => (
                <button
                  key={term.id}
                  type="button"
                  onClick={() => handleInsertSnippet(term.en)}
                  className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-white border border-[#CBD5E1] text-[#0F172A] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {term.en}
                  {showZh && (
                    <span className="ml-1 text-[#64748B] font-normal">
                      {term.zh}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="pt-1">
              <span className="text-xs font-medium text-[#64748B] block mb-1.5">
                Quick Sentence Templates (for lower-tier scaffolding):
              </span>
              <div className="flex flex-wrap gap-2">
                {sentenceStarters.map((line, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleInsertSnippet(line)}
                    className="px-2.5 py-1 rounded text-xs text-[#475569] bg-white border border-[#E2E8F0] hover:border-[#94A3B8] hover:text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    + Step {i + 1} Sentence
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Textarea Editor */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <label htmlFor="dse-answer-input" className="font-medium text-[#334155]">
              Your Answer (Write in complete English prose)
            </label>
            <span className="font-mono tabular-nums">{wordCount} words</span>
          </div>

          <textarea
            id="dse-answer-input"
            rows={8}
            value={draftText}
            onChange={(e) => onChangeDraft(e.target.value)}
            placeholder="Write your step-by-step procedure here. Remember: do NOT mention apparatus, and write in logical complete sentences to earn the Communication mark..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-3 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/25 focus:border-[#0284C7]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleEvaluate}
                disabled={!draftText.trim()}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Check 5-Mark Score</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-3.5 py-2 rounded-lg text-sm font-medium border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowModel((v) => !v)}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              {showModel ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showModel ? 'Hide 5-Mark Model Answer' : 'Show 5-Mark Model Answer'}</span>
            </button>
          </div>

          {showModel && (
            <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
              <div className="text-xs font-semibold text-[#059669]">
                Annotated 5-Mark Model Answer (4 Knowledge + 1 Communication)
              </div>
              <p className="text-sm leading-relaxed text-[#0F172A]">
                {MODEL_ANSWER_5_MARKS}
              </p>
              {showZh && (
                <p className="text-xs text-[#475569] leading-relaxed">
                  中文要點結構：先加過量固體碳酸鎂至稀硫酸並過濾／傾析除去未反應固體 → 加熱濾液至飽和 → 室溫緩慢冷卻析出晶體 → 過濾晶體、用少量冷去離子水清洗、再用濾紙吸乾（或放進乾燥器／溫和烘乾）。
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Right 5 Columns: Instant HKDSE Rubric & Communication Mark Diagnostic */}
      <aside className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              DSE Grading Report
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {showZh
                ? '即時對照 2023 Q9 評分準則與表達分條件'
                : 'Evaluated against HKEAA 2023 Q9 Marking Scheme'}
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-2xl font-semibold text-[#0284C7]">
              {report ? `${report.totalScore} / 5` : '— / 5'}
            </div>
          </div>
        </div>

        {!report ? (
          <div className="p-6 text-sm text-[#64748B] space-y-3">
            <p>
              Draft your answer on the left and click <strong>Check 5-Mark Score</strong> to inspect:
            </p>
            <ul className="space-y-2 text-xs text-[#475569] list-disc pl-4">
              <li>All 4 chemical knowledge marks and accepted synonyms</li>
              <li>Chronological order and sentence completeness for the Communication mark</li>
              <li>Common HKDSE traps (heating to dryness, excess acid, warm wash water)</li>
            </ul>
          </div>
        ) : (
          <>
            {/* Fatal Warnings if any */}
            {report.warnings.length > 0 && (
              <div className="p-4 bg-[#FEF2F2] space-y-2">
                {report.warnings.map((w) => (
                  <div key={w.code} className="flex items-start gap-2 text-xs text-[#DC2626]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">{w.messageEn}</p>
                      {showZh && <p className="text-[#991B1B] mt-0.5">{w.messageZh}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 4 Knowledge Marks */}
            <div className="divide-y divide-[#E2E8F0]">
              {report.marks.map((m) => (
                <div key={m.id} className="p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {m.titleEn}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                        m.earned ? 'text-[#059669]' : 'text-[#DC2626]'
                      }`}
                    >
                      {m.earned ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>1 / 1</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>0 / 1</span>
                        </>
                      )}
                    </span>
                  </div>
                  {!m.earned && (
                    <p className="text-xs text-[#DC2626]">
                      Missing: {m.missingHintEn}
                    </p>
                  )}
                  {showZh && (
                    <p className="text-xs text-[#64748B]">{m.missingHintZh}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Mark 5: Communication Mark */}
            <div className="p-5 bg-[#F8FAFC] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A]">
                  Mark 5 · Communication Mark
                  {showZh && '（表達分）'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                    report.communicationMark === 1
                      ? 'text-[#059669]'
                      : 'text-[#D97706]'
                  }`}
                >
                  {report.communicationMark === 1 ? 'EARNED · 1 / 1' : 'NOT EARNED · 0 / 1'}
                </span>
              </div>

              <div className="space-y-2">
                {report.communicationReasons.map((r, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs">
                    {r.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className={r.passed ? 'text-[#334155]' : 'text-[#0F172A] font-medium'}>
                        {r.labelEn}
                      </span>
                      {showZh && (
                        <span className="block text-[#64748B]">{r.labelZh}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
