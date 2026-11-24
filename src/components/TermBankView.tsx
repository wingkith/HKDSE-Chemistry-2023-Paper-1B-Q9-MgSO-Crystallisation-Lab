import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { TERM_BANK, TermEntry } from '../data/dseContent';

interface TermBankViewProps {
  showZh: boolean;
}

export const TermBankView: React.FC<TermBankViewProps> = ({ showZh }) => {
  const [category, setCategory] = useState<'all' | TermEntry['category']>('all');
  const [query, setQuery] = useState('');

  const filters: { id: 'all' | TermEntry['category']; labelEn: string; labelZh: string }[] = [
    { id: 'all', labelEn: 'All Terms', labelZh: '全部詞彙' },
    { id: 'reaction', labelEn: 'Reaction', labelZh: '反應' },
    { id: 'separation', labelEn: 'Separation', labelZh: '分離' },
    { id: 'crystallisation', labelEn: 'Crystallisation', labelZh: '結晶' },
    { id: 'drying', labelEn: 'Wash & Dry', labelZh: '清洗及弄乾' },
  ];

  const filtered = TERM_BANK.filter((item) => {
    const matchCategory = category === 'all' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.en.toLowerCase().includes(q) ||
      item.zh.toLowerCase().includes(q) ||
      item.examPhrase.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
      <div className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#0F172A]">
            Bilingual HKDSE Salt Preparation Term Bank
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            {showZh
              ? '精選 HKDSE 2023 Q9 得分關鍵詞彙、中英對照及完整例句。'
              : 'Essential scoring vocabulary, Chinese translations, and exam-ready phrasing.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg overflow-x-auto">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCategory(f.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  category === f.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {f.labelEn}
                {showZh && (
                  <span className="ml-1 text-[#64748B] font-normal">{f.labelZh}</span>
                )}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English or 中文..."
              className="pl-9 pr-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 text-center text-sm text-[#64748B]">
          No matching terms found. Try clearing your search filter.
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0]">
          {filtered.map((term) => (
            <div
              key={term.id}
              className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
            >
              <div className="md:col-span-4 space-y-1">
                <div className="text-xs text-[#64748B]">
                  {term.categoryLabelEn}
                  {showZh && ` · ${term.categoryLabelZh}`}
                </div>
                <div className="text-base font-semibold text-[#0F172A]">
                  {term.en}
                </div>
                <div className="text-sm font-medium text-[#0284C7]">
                  {term.zh}
                </div>
              </div>

              <div className="md:col-span-4">
                <div className="text-xs text-[#64748B] mb-1">Exam Phrasing</div>
                <p className="text-sm text-[#0F172A] font-medium leading-relaxed">
                  “{term.examPhrase}”
                </p>
              </div>

              <div className="md:col-span-4">
                <div className="text-xs text-[#64748B] mb-1">Why Examiners Check This</div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {term.noteEn}
                </p>
                {showZh && (
                  <p className="text-xs text-[#64748B] leading-relaxed mt-1">
                    {term.noteZh}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
